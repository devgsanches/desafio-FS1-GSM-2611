"""legado.csv -> saida.json (clientes, processos, negocios, rejeitados).
"""

import csv
import json
import re
import sys
import unicodedata
from collections import defaultdict
from dataclasses import asdict
from datetime import date
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from pathlib import Path

from dtos import ClienteDTO, NegocioDTO, ProcessoDTO, RejeitadoDTO

TRIBUNAIS = {"TJSP", "TJRJ", "TJMG", "TJMS", "TJPR", "TRF3", "TRT2"}
NOMES_TRIBUNAL = {
    "tribunal de justica de sao paulo": "TJSP",
    "tribunal de justica do rio de janeiro": "TJRJ",
    "tribunal de justica de minas gerais": "TJMG",
    "tribunal de justica de mato grosso do sul": "TJMS",
    "tribunal de justica do parana": "TJPR",
    "tribunal regional federal da 3a regiao": "TRF3",
    "tribunal regional do trabalho da 2a regiao": "TRT2",
}
# (J, TR) do número CNJ -> sigla. Fonte de verdade do tribunal.
CNJ_TRIBUNAL = {
    ("8", "26"): "TJSP", ("8", "19"): "TJRJ", ("8", "13"): "TJMG", ("8", "12"): "TJMS",
    ("8", "16"): "TJPR", ("4", "03"): "TRF3", ("5", "02"): "TRT2",
}
# acordos.md + variantes de gênero/caixa ("concluido"); chave já normalizada.
STATUS = {
    "em andamento": "EM_ANDAMENTO",
    "concluida": "CONCLUIDO", "concluido": "CONCLUIDO",
    "cancelada": "CANCELADO", "cancelado": "CANCELADO",
    "cancelada apos assinatura": "CANCELADO",
    "perdida": "PERDIDO", "perdido": "PERDIDO",
}
CLASSE_VAZIA = {"", "nao se aplica", "n/a", "na", "-", "null"}
PARTICULAS = {"de", "da", "do", "das", "dos", "e"}


def _norm(s):
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", s).strip().lower()


def _digitos(s):
    return re.sub(r"\D", "", s or "")


# ---------- parser: devolve o valor limpo ----------

def parse_cnj(raw, avisos=None):
    d = _digitos(raw)
    if len(d) != 20:
        raise ValueError(f"processo inválido (não tem 20 dígitos CNJ): {raw!r}")
    if 98 - int(d[:7] + d[9:] + "00") % 97 != int(d[7:9]):
        raise ValueError(f"processo com dígito verificador CNJ inválido: {raw!r}")
    return d


def parse_cpf(raw, avisos=None):
    d = _digitos(raw)
    if 0 < len(d) < 11:
        d = d.zfill(11)  # zeros à esquerda perdidos; o DV abaixo protege contra falso positivo
    if len(d) != 11 or d == d[0] * 11:
        raise ValueError(f"CPF inválido: {raw!r}")
    for n in (9, 10):
        soma = sum(int(d[i]) * (n + 1 - i) for i in range(n))
        if (soma * 10 % 11) % 10 != int(d[n]):
            raise ValueError(f"CPF com dígito verificador inválido: {raw!r}")
    return d


def parse_tribunal(raw, cnj, avisos):
    """Tribunal vem do CNJ (J.TR). O campo livre só é conferido."""
    derivado = CNJ_TRIBUNAL.get((cnj[13], cnj[14:16]))
    if derivado is None:
        raise ValueError(f"tribunal do CNJ (J={cnj[13]}, TR={cnj[14:16]}) fora da lista aceita")
    chave = re.sub(r"[^A-Z0-9]", "", _norm(raw).upper())
    informado = chave if chave in TRIBUNAIS else NOMES_TRIBUNAL.get(_norm(raw))
    if informado is None and (raw or "").strip():
        avisos.append(f"tribunal {raw.strip()!r} desconhecido; usado o do CNJ ({derivado})")
    elif informado and informado != derivado:
        avisos.append(f"tribunal informado {informado} difere do CNJ; prevaleceu {derivado}")
    return derivado


def parse_valor_centavos(raw, avisos):
    s = (raw or "").replace("R$", "").strip()
    if not s:
        return None
    if "," in s:  # pt-BR: 1.234,56
        s = s.replace(".", "").replace(",", ".")
    elif re.fullmatch(r"\d{1,3}(\.\d{3})+", s):  # '15.000' sem vírgula
        s = s.replace(".", "")
        avisos.append(f"valor {raw.strip()!r} sem vírgula lido como milhar pt-BR")
    try:
        v = Decimal(s)
    except InvalidOperation:
        raise ValueError(f"valor_bruto ilegível: {raw!r}")
    if v < 0:
        raise ValueError(f"valor_bruto negativo: {raw!r}")
    return int((v * 100).quantize(Decimal(1), ROUND_HALF_UP))  # Decimal, nunca float


def parse_desagio(raw, avisos):
    s = (raw or "").strip()
    if not s:
        return None
    tem_pct = "%" in s
    s = s.replace("%", "").replace(",", ".").strip()
    try:
        v = Decimal(s)
    except InvalidOperation:
        raise ValueError(f"deságio ilegível: {raw!r}")
    if not tem_pct and 0 < v < 1:  # '0,3' = fração
        v *= 100
        avisos.append(f"deságio {raw.strip()!r} lido como fração ({v}%)")
    if not 0 <= v <= 100:
        raise ValueError(f"deságio fora de 0–100: {raw!r}")
    return v.quantize(Decimal("0.01"), ROUND_HALF_UP)


def parse_status(raw, avisos=None):
    novo = STATUS.get(_norm(raw))
    if novo is None:
        raise ValueError(f"status sem de-para: {raw!r}")
    return novo


def parse_data(raw, avisos):
    s = (raw or "").strip()
    if not s:
        return None
    if s.startswith("0000-00-00"):  # data zero do MySQL = NULL
        avisos.append("data_compra zero do MySQL -> NULL")
        return None
    m = re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", s)
    if m:
        d, mth, y = m.groups()
    else:
        m = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})(?:[ T]\d{2}:\d{2}(?::\d{2})?)?", s)
        if not m:
            avisos.append(f"data_compra ilegível {s!r} -> NULL")
            return None
        y, mth, d = m.groups()
    try:
        return date(int(y), int(mth), int(d))
    except ValueError:
        avisos.append(f"data_compra inexistente {s!r} -> NULL")
        return None


def limpar_nome(raw):
    n = re.sub(r"\s+", " ", raw or "").strip()
    if not n:
        raise ValueError("cliente sem nome")
    return n


def _titulo(nome):
    ws = [w.lower() if (i and w.lower() in PARTICULAS) else w.capitalize()
          for i, w in enumerate(nome.lower().split())]
    return " ".join(ws)


def escolher_nome(candidatos):
    """candidatos: [(atualizado_em, nome)]. Mais recente já bem formatado; senão, Title Case."""
    ordenados = sorted(candidatos, key=lambda c: c[0], reverse=True)
    for _, n in ordenados:
        if n != n.lower() and n != n.upper():
            return n
    return _titulo(ordenados[0][1])


def limpar_classe(raw):
    c = re.sub(r"\s+", " ", raw or "").strip()
    return None if _norm(c) in CLASSE_VAZIA else c


# ---------- transformação ----------

def transformar(linhas):
    negocios, rejeitados = [], []
    nomes, classes, tribunais = defaultdict(list), defaultdict(list), {}
    vistos_id, assinaturas = set(), {}

    for row in linhas:
        erros, avisos = [], []

        def tentar(f, *args):
            try:
                return f(*args)
            except ValueError as e:
                erros.append(str(e))

        lid_raw = (row.get("id") or "").strip()
        lid = int(lid_raw) if lid_raw.isdigit() else None
        if lid is None:
            erros.append(f"id inválido: {lid_raw!r}")
        elif lid in vistos_id:
            erros.append("legado_id repetido")
        cnj = tentar(parse_cnj, row.get("processo"))
        cpf = tentar(parse_cpf, row.get("cliente_cpf"))
        nome = tentar(limpar_nome, row.get("cliente_nome"))
        valor = tentar(parse_valor_centavos, row.get("valor_bruto"), avisos)
        desag = tentar(parse_desagio, row.get("desagio"), avisos)
        status = tentar(parse_status, row.get("status"))
        data = parse_data(row.get("data_compra"), avisos)
        trib = tentar(parse_tribunal, row.get("tribunal"), cnj, avisos) if cnj else None

        if erros:
            rejeitados.append(RejeitadoDTO(lid_raw or None, "; ".join(erros), dict(row)))
            continue

        vistos_id.add(lid)
        ass = (cnj, cpf, valor, desag, status, data)
        if ass in assinaturas:
            avisos.append(f"possível duplicata do negócio {assinaturas[ass]} (mesmos processo, cliente, "
                          "valor, deságio, status e data); migrado pela regra 1 linha = 1 negócio")
        else:
            assinaturas[ass] = lid
        atual = (row.get("atualizado_em") or "").strip()
        nomes[cpf].append((atual, nome))
        classes[cnj].append((atual, limpar_classe(row.get("classe"))))
        tribunais[cnj] = trib
        negocios.append(NegocioDTO(lid, cnj, cpf, valor, desag, status, data, avisos))

    clientes = [ClienteDTO(cpf, escolher_nome(c)) for cpf, c in nomes.items()]
    processos = []
    for cnj, cs in classes.items():
        classe = next((c for _, c in sorted(cs, key=lambda x: x[0], reverse=True) if c), None)
        processos.append(ProcessoDTO(cnj, tribunais[cnj], classe))
    return {"clientes": clientes, "processos": processos, "negocios": negocios, "rejeitados": rejeitados}


def _json_default(o):
    if isinstance(o, Decimal):
        return float(o)
    if isinstance(o, date):
        return o.isoformat()
    raise TypeError(type(o))


def principal(entrada, saida):
    with open(entrada, encoding="utf-8-sig", newline="") as f:
        res = transformar(csv.DictReader(f))
    payload = {k: [asdict(x) for x in v] for k, v in res.items()}
    Path(saida).write_text(json.dumps(payload, ensure_ascii=False, indent=2, default=_json_default),
                           encoding="utf-8")
    print({k: len(v) for k, v in payload.items()})


if __name__ == "__main__":
    principal(sys.argv[1] if len(sys.argv) > 1 else "../legado.csv",
              sys.argv[2] if len(sys.argv) > 2 else "saida.json")
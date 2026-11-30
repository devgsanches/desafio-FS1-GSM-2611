import csv
from datetime import date
from decimal import Decimal
from pathlib import Path

import pytest

from transformacao import (parse_cnj, parse_cpf, parse_data, parse_desagio, parse_status,
                           parse_tribunal, parse_valor_centavos, transformar)

AMOSTRA = Path(__file__).parent.parent / "legado.csv"


def test_valor_vira_centavos_sem_float():
    av = []
    assert parse_valor_centavos("R$ 15.000,00", av) == 1500000
    assert parse_valor_centavos("R$ 9.999,99", av) == 999999 
    assert parse_valor_centavos("4.750,00", av) == 475000
    assert parse_valor_centavos("1234.5", av) == 123450  
    assert parse_valor_centavos("", av) is None 
    assert av == []
    assert parse_valor_centavos("15.000", av) == 1500000
    assert av 


def test_cnj_incompleto_ou_texto_e_rejeitado():
    for ruim in ("ver anexo", "0001234-56.2021.8.26", ""):
        with pytest.raises(ValueError):
            parse_cnj(ruim)


def test_status_de_para_e_desconhecido_rejeita():
    assert parse_status("CANCELADA após assinatura") == "CANCELADO"
    assert parse_status("concluido") == "CONCLUIDO"
    with pytest.raises(ValueError):
        parse_status("Aguardando assistente")


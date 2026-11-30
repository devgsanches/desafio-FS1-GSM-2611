from dataclasses import dataclass, field
from datetime import date
from decimal import Decimal
from typing import Optional


@dataclass(frozen=True)
class ClienteDTO:
    cpf: str  # 11 dígitos
    nome: str


@dataclass(frozen=True)
class ProcessoDTO:
    numero_cnj: str  # 20 dígitos
    tribunal_sigla: str
    classe: Optional[str]


@dataclass
class NegocioDTO:
    legado_id: int
    numero_cnj: str  # -> processo
    cpf: str  # -> cliente
    valor_bruto_centavos: Optional[int]
    desagio_percentual: Optional[Decimal]
    status: str
    data_compra: Optional[date]
    avisos: list = field(default_factory=list)


@dataclass
class RejeitadoDTO:
    legado_id: Optional[str]
    motivo: str
    linha_original: dict

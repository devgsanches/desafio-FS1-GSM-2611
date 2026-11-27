import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pole, PrismaClient } from '../generated/prisma/client';

type CourtJson = { sigla: string; nome: string };

type LawyerJson = { nome: string; numero_oab: string; uf_oab: string };

type CommunicationJson = {
  id: number;
  data_disponibilizacao: string;
  siglaTribunal: string;
  tipoComunicacao: string;
  nomeOrgao: string;
  texto: string;
  numero_processo: string;
  numeroprocessocommascara: string;
  nomeClasse: string;
  meio: string;
  meiocompleto: string;
  destinatarios: { nome: string; polo: string }[];
  destinatarioadvogados?: { advogado: LawyerJson }[];
};

const poles: Record<string, Pole> = { A: Pole.ACTIVE, P: Pole.PASSIVE };

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const load = <T>(file: string): T =>
  JSON.parse(readFileSync(join(__dirname, '../data', file), 'utf-8'));

async function main() {
  const courts = load<CourtJson[]>('tribunais.json');
  const { items } = load<{ items: CommunicationJson[] }>('comunicacoes.json');

  for (const c of courts) {
    const data = { acronym: c.sigla, name: c.nome };
    await prisma.court.upsert({ where: { acronym: c.sigla }, update: data, create: data });
  }
  const courtIds = new Map((await prisma.court.findMany()).map((c) => [c.acronym, c.id]));

  const cases = new Map<
    string,
    { number: string; formattedNumber: string; class: string; courtId: string }
  >();
  for (const i of items) {
    if (cases.has(i.numero_processo)) continue;

    const courtId = courtIds.get(i.siglaTribunal);
    if (!courtId) throw new Error(`Tribunal não encontrado: ${i.siglaTribunal}`);

    cases.set(i.numero_processo, {
      number: i.numero_processo,
      formattedNumber: i.numeroprocessocommascara,
      class: i.nomeClasse,
      courtId,
    });
  }
  for (const c of cases.values()) {
    await prisma.case.upsert({ where: { number: c.number }, update: c, create: c });
  }
  const caseIds = new Map((await prisma.case.findMany()).map((c) => [c.number, c.id]));

  const lawyers = new Map<string, LawyerJson>();
  for (const i of items) {
    for (const { advogado } of i.destinatarioadvogados ?? []) {
      lawyers.set(`${advogado.numero_oab}/${advogado.uf_oab}`, advogado);
    }
  }
  for (const l of lawyers.values()) {
    const data = { name: l.nome, oabNumber: l.numero_oab, oabState: l.uf_oab };
    await prisma.lawyer.upsert({
      where: { oabNumber_oabState: { oabNumber: l.numero_oab, oabState: l.uf_oab } },
      update: data,
      create: data,
    });
  }
  const lawyerIds = new Map(
    (await prisma.lawyer.findMany()).map((l) => [`${l.oabNumber}/${l.oabState}`, l.id]),
  );

  for (const i of items) {
    const id = BigInt(i.id);
    const data = {
      caseId: caseIds.get(i.numero_processo)!,
      judicialBody: i.nomeOrgao,
      availabilityDate: new Date(i.data_disponibilizacao),
      type: i.tipoComunicacao,
      medium: i.meio,
      mediumName: i.meiocompleto,
      text: i.texto,
      becameFinal: /transitou em julgado/i.test(i.texto),
    };
    const recipients = i.destinatarios.map((d) => {
      const pole = poles[d.polo];
      if (!pole) throw new Error(`Polo desconhecido: ${d.polo} (comunicação ${i.id})`);
      return { name: d.nome, pole };
    });
    const lawyerLinks = (i.destinatarioadvogados ?? []).map(({ advogado }) => ({
      lawyerId: lawyerIds.get(`${advogado.numero_oab}/${advogado.uf_oab}`)!,
    }));

    await prisma.$transaction([
      prisma.communication.upsert({ where: { id }, update: data, create: { id, ...data } }),
      prisma.recipient.deleteMany({ where: { communicationId: id } }),
      prisma.communicationLawyer.deleteMany({ where: { communicationId: id } }),
      prisma.recipient.createMany({
        data: recipients.map((r) => ({ ...r, communicationId: id })),
      }),
      prisma.communicationLawyer.createMany({
        data: lawyerLinks.map((l) => ({ ...l, communicationId: id })),
      }),
    ]);
  }

  console.log(
    `Seed ok: ${courts.length} tribunais, ${cases.size} processos, ${items.length} comunicações, ${lawyers.size} advogados`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

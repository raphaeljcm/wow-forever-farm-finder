import { formatNumber } from '../format.ts';
import type { Messages } from './en.ts';

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
const number = (value: number) => formatNumber(value, 'pt-BR');

export const pt: Messages = {
  tag: 'pt-BR',
  language: 'Idioma',
  auctionHouse: 'Casa de leilões',
  footer: region =>
    `PvP, ${region}. Dados da API Battle.net da Blizzard. Projeto de fã, sem vínculo com a Blizzard Entertainment nem apoio dela.`,

  pricesFrom: time => `Preços de ${time}`,
  noPrices: 'Ainda não há preços.',
  demo: 'Números de demonstração. Estes preços são inventados, então não farme com base neles.',
  stale: hours =>
    `Estes preços são de ${hours} horas atrás. A atualização automática pode ter parado.`,
  salesUnknown:
    'As vendas só aparecem na segunda atualização, cerca de uma hora depois da primeira. Até lá, o valor de farm se baseia na quantidade à venda.',
  salesEarly: hours =>
    `Por enquanto, as vendas se baseiam em só ${hours} h de dados. Elas ficam mais confiáveis depois de um dia.`,
  noMatches: 'Nenhum item corresponde a estes filtros.',
  itemCount: total => `${number(total)} ${total === 1 ? 'item' : 'itens'}`,
  itemCountLimited: (total, shown) =>
    `${number(total)} itens, mostrando os primeiros ${shown}`,

  type: 'Tipo',
  search: 'Buscar itens',
  units: 'Unidades que eu farmaria',
  minSold: 'Mín. de vendas por dia',
  categories: {
    gathering: 'Toda a coleta',
    skinning: 'Esfolamento',
    herbalism: 'Herborismo',
    mining: 'Mineração',
    cloth: 'Tecidos de alfaiataria',
    fishing: 'Pesca',
    enchanting: 'Encantamento',
    elemental: 'Elementais',
    crafted: 'Materiais fabricados',
    materials: 'Outros materiais',
    weapons: 'Armas',
    armor: 'Armaduras',
    recipes: 'Receitas',
    consumables: 'Consumíveis',
    other: 'Outros',
    all: 'Tudo',
  },
  columns: {
    name: 'Item',
    category: 'Tipo',
    skill: 'Perícia',
    farmValue: 'Valor de farm',
    price: 'Preço unitário',
    min: 'Mais barato',
    soldPerDay: 'Vendas por dia',
    listed: 'À venda',
    vsWeek: 'vs. semana',
  },
  vendorPaysMore: 'NPC paga mais',
  whereToGet: 'Onde conseguir, no Wowhead',
  opensInNewTab: 'abre em uma nova aba',
  needsSkill: (profession, skill) => `Exige ${profession} ${skill}`,
  each: price => `${price} cada`,
  demandLevels: {
    fast: 'Vende rápido',
    steady: 'Vende bem',
    slow: 'Vende devagar',
  },
  sortBy: 'Ordenar por',
  ascending: 'Menor primeiro',
  descending: 'Maior primeiro',
  close: 'Fechar',

  demandUnknown:
    'Depois da próxima atualização vai dar para saber se as pessoas estão comprando este item.',
  noDemand: (hours, listed) =>
    `Nenhuma venda vista ${hours === 1 ? 'na última hora' : `nas últimas ${hours} horas`}, com ${number(listed)} à venda. Pode ser difícil vender.`,
  demand: (sold, listed, days) =>
    `Cerca de ${number(sold)} vendidos por dia. Nesse ritmo, os ${number(listed)} à venda agora sairiam em ${
      days < 1
        ? 'menos de um dia'
        : `cerca de ${count(Math.round(days), 'dia')}`
    }.`,

  historyLoading: 'Carregando a última semana…',
  historyFailed:
    'Não foi possível carregar a última semana. Feche este item e abra de novo.',
  historyEmpty: hours =>
    `Os gráficos começam quando houver mais histórico. Eles ganham um ponto a cada ${hours} horas e mostram a última semana.`,
  notListed: 'Não estava à venda',
  priceNow: price => `${price} agora`,
  soldOnAverage: sold => `${sold} em média`,

  help: {
    open: 'Como funciona',
    close: 'Entendi',
    title: 'Como usar',
    intro:
      'Esta página mostra o que vale a pena farmar e vender na casa de leilões PvP do WoW: Forever. Os preços são atualizados mais ou menos a cada hora.',
    steps: [
      'Escolha o que seu personagem consegue farmar, como Esfolamento ou Mineração.',
      'Olhe o topo da lista. Ela é ordenada por valor de farm.',
      'Abra um item para ver se as pessoas estão comprando, como o preço variou na última semana e onde conseguir, no Wowhead. Na tabela, o pino de mapa leva direto para lá.',
    ],
    columnsTitle: 'O que as colunas significam',
    columns: {
      skill:
        'O nível de profissão que você precisa para coletar. Em Esfolamento é aproximado (~), porque depende do nível da fera.',
      farmValue:
        'Quanto você poderia ganhar farmando este item agora, já sem a taxa da casa de leilões. Comece por aqui: quanto maior, melhor.',
      price: 'Por quanto uma unidade realmente vende agora.',
      min: 'O menor preço anunciado. Fique um pouco abaixo dele para vender primeiro.',
      soldPerDay:
        'Quantas unidades vendem por dia. Um preço alto vale pouco se isto estiver perto de zero.',
      listed: 'Com quantas unidades você está competindo.',
      vsWeek: 'O preço de hoje comparado com a média da última semana.',
    },
    vendorTitle: 'NPC paga mais',
    vendor:
      'Uma etiqueta vermelha ao lado de alguns nomes. Venda esses itens para qualquer comerciante NPC: você recebe pelo menos o mesmo que aqui, na hora.',
    farmValueTitle: 'Como funciona o valor de farm',
    farmValue:
      'Digamos que um pelego venda por 2g, saiam 40 por dia e você farme 100. Outras pessoas também estão vendendo, então contamos que você venda um quarto dos 40 do dia, ou seja, 10. Isso dá 20g, ou 19g depois da taxa de 5%. Mude “Unidades que eu farmaria” para o quanto você pretende coletar.',
    estimate:
      'As vendas são uma estimativa: contamos os anúncios que somem entre uma atualização e outra, e alguns deles foram cancelados. Também não sabemos quanto tempo cada item leva para farmar.',
  },
};

import { listarBrincadeiras, listarMicroaulas } from '@/conteudo'
import type { IdiomaLiberado } from '@/domain/conteudo'
import { dataDe, horaDe } from '@/domain/data'
import { VERSAO_DA_EXPORTACAO, type DadosDaFamilia } from '@/domain/exportacao'
import { FAIXAS_ETARIAS } from '@/domain/faixa-etaria'
import type { Idioma, Preferencias } from '@/domain/preferencias'
import { IDIOMAS, NOMES_DOS_IDIOMAS } from '@/locales'

/** O nome para ler ou, se o app não o conhece mais, o próprio código: nada se perde. */
const nomeDe = (nomes: Readonly<Record<string, string>> | undefined, codigo: string) =>
  nomes && Object.hasOwn(nomes, codigo) ? nomes[codigo]! : codigo

const titulos = (itens: { id: string; titulo: string }[]) =>
  Object.fromEntries(itens.map(({ id, titulo }) => [id, titulo]))

/**
 * O arquivo que a família leva: um JSON com os nomes no idioma do app, para alguém ler sem o FocusFoxFun. O que
 * ela escreveu sai como está. `formato`, `versao` e `idioma` não são traduzidos.
 */
export function montarArquivo(
  dados: DadosDaFamilia,
  preferencias: Preferencias,
  idioma: IdiomaLiberado,
  agora: Date,
): string {
  const { exportar, perfil, registro, seguranca, ajustes } = IDIOMAS[idioma]
  const { campos, valores } = exportar
  // De todas as faixas, porque a família pode ter trocado de faixa depois de brincar ou de ler.
  const brincadeiras = titulos(FAIXAS_ETARIAS.flatMap((f) => listarBrincadeiras(f, idioma)))
  const microaulas = titulos(FAIXAS_ETARIAS.flatMap((f) => listarMicroaulas(f, idioma)))
  const simOuNao = (valor: boolean) => (valor ? valores.sim : valores.nao)
  const nomeDoIdioma = (codigo: Idioma) => nomeDe(NOMES_DOS_IDIOMAS, codigo)
  const leitura = ({ microaula, dia }: { microaula: string; dia: string }) => ({
    [campos.dia]: dia,
    [campos.microaula]: nomeDe(microaulas, microaula),
  })

  const arquivo = {
    formato: 'focusfoxfun-exportacao',
    versao: VERSAO_DA_EXPORTACAO,
    idioma,
    aviso: campos.aviso,
    [campos.geradoEm]: `${dataDe(agora)} ${horaDe(agora)}`,
    [campos.perfil]: dados.perfil && {
      [campos.apelido]: dados.perfil.apelido,
      [campos.faixa]: perfil.faixas[dados.perfil.faixa],
    },
    [campos.registros]: dados.registros.map((item) => ({
      [campos.tema]: registro.temas[item.tema],
      [campos.dia]: item.dia,
      [campos.hora]: item.hora,
      [campos.detalhes]: Object.entries(item.detalhes).map(([grupo, opcao]) => {
        const grupos: Record<string, Record<string, string>> = registro.detalhes[item.tema]
        return nomeDe(grupos[grupo], opcao)
      }),
      [campos.observacao]: item.observacao,
      [campos.escritoNoDia]: item.escritoNoDia,
      [campos.criadoEm]: item.criadoEm,
    })),
    [campos.perguntas]: dados.perguntas,
    [campos.sessoes]: dados.sessoes.map((sessao) => ({
      [campos.dia]: sessao.dia,
      [campos.comecouEm]: sessao.comecouEm,
      [campos.brincadeiras]: sessao.brincadeiras.map((id) => nomeDe(brincadeiras, id)),
    })),
    [campos.sessaoEmAndamento]: dados.sessaoEmAndamento && {
      [campos.dia]: dados.sessaoEmAndamento.dia,
      [campos.comecouEm]: dados.sessaoEmAndamento.comecouEm,
      [campos.brincadeiras]: dados.sessaoEmAndamento.etapas.map(({ brincadeira, situacao }) => ({
        [campos.brincadeira]: nomeDe(brincadeiras, brincadeira),
        [campos.situacao]: valores.situacoes[situacao],
      })),
    },
    [campos.leituras]: dados.leituras.map(leitura),
    [campos.ideiaDeHoje]: dados.ideiaDeHoje && leitura(dados.ideiaDeHoje),
    [campos.ajustes]: {
      [campos.regiao]: seguranca.regiao.opcoes[dados.ajustes.regiao],
      [campos.idiomaDoDocumento]: dados.ajustes.idiomaDoDocumento
        ? nomeDoIdioma(dados.ajustes.idiomaDoDocumento)
        : valores.doApp,
      [campos.som]: simOuNao(dados.ajustes.som),
      [campos.idioma]: preferencias.idioma ? nomeDoIdioma(preferencias.idioma) : valores.doAparelho,
      [campos.temaDoApp]: ajustes.conforto.temas[preferencias.tema],
      [campos.animacoes]:
        preferencias.movimento === 'reduzido' ? valores.reduzidas : valores.doAparelho,
      [campos.textoMaior]: simOuNao(preferencias.textoMaior),
    },
  }
  return `${JSON.stringify(arquivo, null, 2)}\n`
}

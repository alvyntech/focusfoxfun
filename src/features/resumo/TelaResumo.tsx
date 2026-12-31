import { Texto } from '@/design-system/Texto'
import { formatarData } from '@/domain/formatar-data'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'
import { IDIOMAS } from '@/locales'
import { CartaoDasPerguntas } from './CartaoDasPerguntas'
import { CartaoDoIdiomaDoDocumento } from './CartaoDoIdiomaDoDocumento'
import { Previa } from './Previa'
import { useResumo } from './useResumo'

/** O que a família leva para a consulta: as perguntas dela e o que anotou nos últimos 14 dias. */
export function TelaResumo() {
  const { resumo: textos } = useTextos()
  const { idioma } = useIdioma()
  const { lido, falhou, reler, escrever } = useResumo()

  return (
    <TelaDeAba titulo={textos.titulo}>
      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
      {lido && (
        <>
          <Texto cor="textoSecundario">
            {`${textos.periodo} · ${formatarData(lido.periodo.de, idioma)} – ${formatarData(lido.periodo.ate, idioma)}`}
          </Texto>
          <CartaoDasPerguntas perguntas={lido.perguntas} escrever={escrever} />
          <CartaoDoIdiomaDoDocumento
            idioma={lido.idioma}
            aoEscolher={(novo) =>
              escrever(({ ajustes }) => ajustes.mudar({ idiomaDoDocumento: novo }))
            }
          />
          {/* Se a releitura falhou, uma prévia velha poderia levar algo que a família já corrigiu. */}
          {!falhou && (
            <Previa
              resumo={lido.resumo}
              hoje={lido.periodo.ate}
              documento={IDIOMAS[lido.idioma].documento}
            />
          )}
        </>
      )}
    </TelaDeAba>
  )
}

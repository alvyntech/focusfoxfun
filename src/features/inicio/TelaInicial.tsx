import { useRouter } from 'expo-router'
import BookOpen from 'lucide-react-native/icons/book-open'
import Play from 'lucide-react-native/icons/play'
import { useCallback } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Repositorios } from '@/data/repositorios'
import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Figura } from '@/design-system/ilustracoes/Figura'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import type { Data } from '@/domain/data'
import { microaulaDoDia } from '@/domain/microaula-do-dia'
import { temJuntos } from '@/domain/perfil'
import { TEMAS_DO_DIARIO } from '@/domain/registro'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useMicroaulas } from '@/features/idioma/useConteudo'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'
import { usePerfil } from '@/features/perfil/usePerfil'
import { IdeiaDeHoje } from './IdeiaDeHoje'
import { useHoje } from './useHoje'

const NENHUMA: ReadonlySet<string> = new Set()

async function lerInicio({ microaulas, sessoes }: Repositorios, hoje: Data) {
  const [ideia, leituras, sessao] = await Promise.all([
    microaulas.ideiaDeHoje(),
    microaulas.leituras(),
    sessoes.emAndamento(),
  ])
  const antes = leituras.filter(({ dia }) => dia < hoje)
  return { ideia, sessao, lidasAntes: new Set(antes.map(({ microaula }) => microaula)) }
}

/**
 * A tela B, que abre com a microaula. É provisória: nenhuma família foi ouvida, e a B é o desempate do
 * RF02 (docs/validacao/decisao-tela-inicial.md).
 *
 * A microaula vem sempre antes de tudo o que aparece só às vezes, para o botão dela caber sem rolar em uma
 * tela de 320 × 568. O teste ao lado mede.
 */
export function TelaInicial() {
  const router = useRouter()
  const { inicio, perfil: textosDoPerfil, sessao: textosDaSessao, registro } = useTextos()
  const { faixa } = usePerfil().perfil
  const microaulas = useMicroaulas(faixa)
  const hoje = useHoje()
  // Em outro dia, é outra leitura: a ideia de ontem some na hora, mesmo que a nova demore ou falhe.
  const ler = useCallback((repositorios: Repositorios) => lerInicio(repositorios, hoje), [hoje])
  const { dados, carregando, falhou, reler, escrever } = useLeitura(ler)

  // Dura um instante. Sem as leituras, a microaula do dia poderia aparecer e trocar.
  if (carregando) return <TelaDeAba titulo={inicio.titulo}>{null}</TelaDeAba>

  const comId = (id: string | null | undefined) => microaulas.find((item) => item.id === id)
  const doDia = comId(
    microaulaDoDia(
      microaulas.map(({ id }) => id),
      dados?.lidasAntes ?? NENHUMA,
      hoje,
    ),
  )
  const comJuntos = temJuntos(faixa)
  const sessao = comJuntos ? dados?.sessao : null

  return (
    <TelaDeAba titulo={inicio.titulo}>
      {doDia && (
        <Cartao>
          <View style={estilos.doDia}>
            <Figura nome={doDia.arte} />
            <View style={estilos.titulo}>
              <Texto variante="apoio" cor="textoSecundario">
                {inicio.microaula.titulo}
              </Texto>
              <Texto variante="secao" cabecalho>
                {doDia.titulo}
              </Texto>
            </View>
          </View>
          <Texto variante="apoio" cor="textoSecundario">
            {inicio.microaula.descricao}
          </Texto>
          <Botao
            rotulo={inicio.microaula.ler}
            icone={BookOpen}
            aoTocar={() =>
              router.navigate({ pathname: '/microaula/[id]', params: { id: doDia.id } })
            }
          />
        </Cartao>
      )}

      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}

      {sessao && (
        <Cartao>
          <Texto variante="secao" cabecalho>
            {inicio.sessaoAberta.titulo}
          </Texto>
          <Texto cor="textoSecundario">
            {textosDaSessao.etapa(sessao.daVez + 1, sessao.etapas.length)}
          </Texto>
          <Botao
            tipo="secundario"
            icone={Play}
            rotulo={inicio.sessaoAberta.continuar}
            aoTocar={() => router.navigate('/sessao')}
          />
        </Cartao>
      )}

      <IdeiaDeHoje
        ideia={comId(dados?.ideia)?.ideia}
        aoTirar={() => escrever((repositorios) => repositorios.microaulas.tirarIdeia())}
      />

      <Cartao>
        <Texto variante="secao" cabecalho>
          {inicio.diario.titulo}
        </Texto>
        <Texto cor="textoSecundario">{inicio.diario.descricao}</Texto>
        <View style={estilos.temas}>
          {TEMAS_DO_DIARIO.map((tema) => (
            <Botao
              key={tema}
              tipo="secundario"
              rotulo={registro.temas[tema]}
              aoTocar={() => router.navigate({ pathname: '/novo-registro', params: { tema } })}
            />
          ))}
        </View>
        <Botao
          tipo="texto"
          rotulo={inicio.diario.abrir}
          aoTocar={() => router.navigate('/diario')}
        />
      </Cartao>

      {/* Com uma sessão aberta, o caminho é continuar aquela. */}
      {comJuntos && !sessao && (
        <Cartao>
          <Texto variante="secao" cabecalho>
            {inicio.juntos.titulo}
          </Texto>
          <Texto cor="textoSecundario">{inicio.juntos.descricao}</Texto>
          <Botao
            tipo="secundario"
            rotulo={inicio.juntos.abrir}
            aoTocar={() => router.navigate('/juntos')}
          />
        </Cartao>
      )}

      <Cartao>
        <Texto variante="secao" cabecalho>
          {inicio.resumo.titulo}
        </Texto>
        <Texto cor="textoSecundario">{inicio.resumo.descricao}</Texto>
        <Botao
          tipo="secundario"
          rotulo={inicio.resumo.abrir}
          aoTocar={() => router.navigate('/resumo')}
        />
      </Cartao>

      {!comJuntos && (
        <Texto variante="apoio" cor="textoSecundario">
          {textosDoPerfil.soOAdulto}
        </Texto>
      )}
    </TelaDeAba>
  )
}

const estilos = StyleSheet.create({
  doDia: { flexDirection: 'row', alignItems: 'center', gap: ESPACO.m },
  titulo: { flex: 1 },
  temas: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACO.p },
})

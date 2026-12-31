import { useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'

import type { Repositorios } from '@/data/repositorios'
import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { TEMAS_DO_DIARIO, type TemaDoDiario } from '@/domain/registro'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useTextos } from '@/features/idioma/useTextos'
import { useHoje } from '@/features/inicio/useHoje'
import { ROLAGEM } from '@/features/navegacao/RolagemComTeclado'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'
import { useAvisoDoDiario, type Aviso } from './aviso'
import { BotoesDosTemas } from './BotoesDosTemas'
import { Fichas } from './Fichas'
import { LinhaDoRegistro } from './LinhaDoRegistro'

/** O começo de um registro novo e a lista de todos, do mais novo para o mais antigo. */
export function TelaDiario() {
  const router = useRouter()
  const { diario, registro } = useTextos()
  const hoje = useHoje()
  const [filtro, setFiltro] = useState<TemaDoDiario | null>(null)
  const { dados, falhou, reler } = useLeitura(
    useCallback(
      ({ registros }: Repositorios) => registros.listar(filtro ? { tema: filtro } : {}),
      [filtro],
    ),
  )

  const aviso = useAvisoDoDiario(
    // Um filtro de outro tema esconderia o registro que acabou de ser salvo.
    useCallback((novo: Aviso) => {
      if (novo === 'guardado') setFiltro(null)
    }, []),
  )
  useAnuncioNoIOS(aviso ? registro[aviso] : undefined)
  // Quem tocou em um filtro e não vê a lista precisa saber que ela ficou vazia.
  useAnuncioNoIOS(filtro && dados?.length === 0 ? diario.vazio.titulo : undefined)

  const abrir = useCallback(
    (id: string) => router.navigate({ pathname: '/registro/[id]', params: { id } }),
    [router],
  )

  return (
    <TelaDeAba
      titulo={diario.titulo}
      lista={(titulo) => (
        <FlatList
          {...ROLAGEM}
          data={dados ?? []}
          keyExtractor={({ id }) => id}
          renderItem={({ item }) => (
            <View style={estilos.item}>
              <LinhaDoRegistro registro={item} hoje={hoje} aoAbrir={abrir} />
            </View>
          )}
          contentContainerStyle={estilos.conteudo}
          ListHeaderComponent={
            <View style={estilos.topo}>
              {titulo}
              {aviso && (
                <View accessibilityLiveRegion="polite">
                  <Texto variante="rotulo" cor="positivo">
                    {registro[aviso]}
                  </Texto>
                </View>
              )}
              <Cartao>
                <Texto variante="secao" cabecalho>
                  {diario.pergunta}
                </Texto>
                <BotoesDosTemas
                  aoEscolher={(tema) =>
                    router.navigate({ pathname: '/novo-registro', params: { tema } })
                  }
                />
              </Cartao>
              <Texto variante="secao" cabecalho>
                {diario.ultimos}
              </Texto>
              <Fichas
                rotulo={diario.filtrar}
                opcoes={[
                  { valor: null, rotulo: diario.todos },
                  ...TEMAS_DO_DIARIO.map((tema) => ({
                    valor: tema,
                    rotulo: registro.temas[tema],
                  })),
                ]}
                escolhida={filtro}
                aoTocar={setFiltro}
              />
              {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
            </View>
          }
          ListEmptyComponent={
            // Antes da primeira leitura, ou se ela falhar, não se sabe se está vazio.
            dados ? (
              <Cartao>
                <View accessibilityLiveRegion="polite">
                  <Texto variante="rotulo">{diario.vazio.titulo}</Texto>
                </View>
                <Texto cor="textoSecundario">
                  {filtro ? diario.vazio.descricaoComFiltro : diario.vazio.descricao}
                </Texto>
              </Cartao>
            ) : undefined
          }
        />
      )}
    />
  )
}

// Sem `gap` no conteúdo: a lista calcula a posição de cada item pela altura dele.
const estilos = StyleSheet.create({
  conteudo: { padding: ESPACO.g },
  topo: { gap: ESPACO.g, paddingBottom: ESPACO.g },
  item: { paddingBottom: ESPACO.p },
})

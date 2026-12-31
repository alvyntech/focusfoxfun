import Check from 'lucide-react-native/icons/check'
import Play from 'lucide-react-native/icons/play'
import Plus from 'lucide-react-native/icons/plus'
import Settings from 'lucide-react-native/icons/settings'
import Trash2 from 'lucide-react-native/icons/trash-2'
import VolumeOff from 'lucide-react-native/icons/volume-off'
import Wind from 'lucide-react-native/icons/wind'
import { useEffect, useState, type ReactNode } from 'react'
import { Appearance, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Alternador } from '@/design-system/Alternador'
import { Botao } from '@/design-system/Botao'
import { BotaoDeIcone } from '@/design-system/BotaoDeIcone'
import { Campo } from '@/design-system/Campo'
import { Cartao } from '@/design-system/Cartao'
import { Dialogo } from '@/design-system/Dialogo'
import { Cenario } from '@/design-system/ilustracoes/Cenario'
import { Ceu } from '@/design-system/ilustracoes/Ceu'
import { Figura, FIGURAS } from '@/design-system/ilustracoes/Figura'
import { Livro } from '@/design-system/ilustracoes/Livro'
import { ListaDeOpcoes } from '@/design-system/ListaDeOpcoes'
import { Marca } from '@/design-system/Marca'
import { Texto } from '@/design-system/Texto'
import { ALVO_INFANTIL, ESPACO, RAIO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { TextoMaior } from '@/design-system/useLetra'
import { useReduzirMovimento } from '@/design-system/useReduzirMovimento'

const TEMAS = { sistema: 'auto', claro: 'light', escuro: 'dark' } as const

const semAcao = () => {}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {titulo}
      </Texto>
      {children}
    </Cartao>
  )
}

/**
 * Só para desenvolvimento: mostra cada componente em cada estado. A rota é app/componentes.tsx. Os textos
 * ficam aqui, e não em src/locales/, porque nenhuma família os vê.
 */
export function TelaDeComponentes() {
  const cores = useCores()
  const { fontScale } = useWindowDimensions()
  const reduzirMovimento = useReduzirMovimento()
  const [tema, setTema] = useState<keyof typeof TEMAS>('sistema')
  const [detalhes, setDetalhes] = useState<string[]>(['provou'])
  const [apelido, setApelido] = useState('Lia')
  const [nota, setNota] = useState('')
  const [som, setSom] = useState(false)
  const [movimento, setMovimento] = useState(true)
  const [textoMaior, setTextoMaior] = useState(false)
  const [dialogoAberto, setDialogoAberto] = useState(false)

  useEffect(() => {
    Appearance.setColorScheme(TEMAS[tema])
    return () => Appearance.setColorScheme('auto')
  }, [tema])

  return (
    <TextoMaior value={textoMaior}>
      <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={estilos.conteudo}>
          <Texto variante="titulo" cabecalho>
            Componentes
          </Texto>
          <Texto cor="textoSecundario">
            {`Letra do sistema em ${Math.round(fontScale * 100)}%. Reduzir movimento: ${reduzirMovimento ? 'sim' : 'não'}. Mude nos ajustes do aparelho para testar.`}
          </Texto>
          <ListaDeOpcoes
            rotulo="Tema"
            opcoes={[
              { valor: 'sistema', rotulo: 'Do sistema' },
              { valor: 'claro', rotulo: 'Claro' },
              { valor: 'escuro', rotulo: 'Escuro' },
            ]}
            escolhida={tema}
            aoEscolher={setTema}
          />

          <Alternador rotulo="Texto maior" ligado={textoMaior} aoMudar={setTextoMaior} />

          <Secao titulo="Textos">
            <Marca nome="FocusFoxFun" />
            <Texto variante="titulo">Título da tela</Texto>
            <Texto variante="secao">Título de seção</Texto>
            <Texto>Fez uma ponte com dois livros.</Texto>
            <Texto variante="rotulo">Rótulo de campo ou botão</Texto>
            <Texto variante="apoio" cor="textoSecundario">
              Texto de apoio
            </Texto>
            <Texto variante="etiqueta">Nome de aba</Texto>
            <Texto variante="rotulo" cor="destaque">
              Texto em destaque
            </Texto>
            <Texto cor="perigo">Texto de perigo</Texto>
            <View style={[estilos.faixa, { backgroundColor: cores.positivoSuave }]}>
              <Texto cor="positivo">Positivo</Texto>
            </View>
            <View style={[estilos.faixa, { backgroundColor: cores.atencaoSuave }]}>
              <Texto cor="atencao">Atenção</Texto>
            </View>
            <View style={[estilos.faixa, { backgroundColor: cores.suave }]}>
              <Texto cor="textoSecundario">Fundo suave</Texto>
            </View>
          </Secao>

          <Secao titulo="Botões">
            <Botao rotulo="Começar" icone={Play} aoTocar={semAcao} />
            <Botao tipo="secundario" rotulo="Adicionar pergunta" icone={Plus} aoTocar={semAcao} />
            <Botao tipo="texto" rotulo="Só ler" aoTocar={semAcao} />
            <Botao tipo="perigo" rotulo="Apagar tudo" icone={Trash2} aoTocar={semAcao} />
            <Botao desativado rotulo="Salvar" icone={Check} aoTocar={semAcao} />
            <Botao ocupado rotulo="Salvando…" aoTocar={semAcao} />
            <View style={estilos.linha}>
              <BotaoDeIcone rotulo="Ajustes" icone={Settings} aoTocar={semAcao} />
              <BotaoDeIcone
                rotulo="Apagar registro"
                icone={Trash2}
                cor="perigo"
                aoTocar={semAcao}
              />
            </View>
          </Secao>

          <Secao titulo="Campos">
            <Campo rotulo="Apelido" valor={apelido} aoMudar={setApelido} ajuda="Opcional." />
            <Campo
              rotulo="Nota"
              valor={nota}
              aoMudar={setNota}
              exemplo="Uma frase já basta."
              variasLinhas
            />
            <Campo
              rotulo="Senha da cópia"
              valor="123"
              aoMudar={semAcao}
              erro="Use pelo menos 8 caracteres."
              teclado={{ secureTextEntry: true }}
            />
          </Secao>

          <Secao titulo="Seletor">
            <ListaDeOpcoes
              varias
              rotulo="Como foi?"
              opcoes={[
                { valor: 'olhou', rotulo: 'Olhou' },
                { valor: 'tocou', rotulo: 'Tocou', ajuda: 'Com a mão ou com a boca' },
                { valor: 'provou', rotulo: 'Provou' },
              ]}
              escolhidas={detalhes}
              aoEscolher={setDetalhes}
            />
          </Secao>

          <Secao titulo="Alternadores">
            <Alternador rotulo="Som" icone={VolumeOff} ligado={som} aoMudar={setSom} />
            <Alternador
              rotulo="Movimento"
              icone={Wind}
              ligado={movimento}
              aoMudar={setMovimento}
              ajuda="As raposas se mexem um pouco."
            />
            <Alternador
              desativado
              rotulo="Movimento parado pelo aparelho"
              icone={Wind}
              ligado={false}
              aoMudar={semAcao}
              ajuda="O aparelho está com “reduzir movimento” ligado."
            />
          </Secao>

          <Secao titulo="Diálogo">
            <Botao
              tipo="secundario"
              rotulo="Abrir diálogo"
              aoTocar={() => setDialogoAberto(true)}
            />
          </Secao>

          <Secao titulo="Alvo da criança">
            <Texto>
              Meça com uma régua: cada lado do quadrado precisa ter pelo menos 2 cm na tela.
            </Texto>
            <View style={[estilos.alvo, { backgroundColor: cores.destaqueSuave }]}>
              <Figura nome="bola" tamanho={96} />
            </View>
          </Secao>

          <Ceu>
            <View style={estilos.textoNoCeu}>
              <Texto variante="titulo">Vamos brincar?</Texto>
              <Texto cor="textoSobreCeu">Três brincadeiras curtas.</Texto>
              <Texto variante="rotulo" cor="destaque">
                Trocar
              </Texto>
            </View>
            <Cenario />
          </Ceu>

          <Secao titulo="Figuras">
            <View style={estilos.linha}>
              {FIGURAS.map((nome) => (
                <Figura key={nome} nome={nome} tamanho={64} />
              ))}
            </View>
            <Livro />
          </Secao>
        </ScrollView>

        <Dialogo
          visivel={dialogoAberto}
          titulo="Novo registro"
          textoFechar="Fechar"
          aoFechar={() => setDialogoAberto(false)}
        >
          <Campo rotulo="O que aconteceu?" valor={nota} aoMudar={setNota} variasLinhas />
          <Botao rotulo="Salvar registro" aoTocar={() => setDialogoAberto(false)} />
        </Dialogo>
      </SafeAreaView>
    </TextoMaior>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { padding: ESPACO.g, gap: ESPACO.g },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACO.p },
  faixa: { padding: ESPACO.m, borderRadius: RAIO.campo },
  alvo: {
    width: ALVO_INFANTIL,
    height: ALVO_INFANTIL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoNoCeu: { padding: ESPACO.gg, gap: ESPACO.p },
})

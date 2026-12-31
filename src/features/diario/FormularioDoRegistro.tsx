import { useRef, useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Campo } from '@/design-system/Campo'
import { Cartao } from '@/design-system/Cartao'
import { Figura } from '@/design-system/ilustracoes/Figura'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useLetra } from '@/design-system/useLetra'
import { aindaNaoChegou, dataDe } from '@/domain/data'
import {
  DETALHES,
  TAMANHO_DA_OBSERVACAO,
  type DadosDoRegistro,
  type Detalhes,
} from '@/domain/registro'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { Fichas } from './Fichas'
import { FIGURA_DO_TEMA } from './figuras'
import { SeletorDeMomento } from './SeletorDeMomento'

type Props = {
  titulo: string
  inicial: DadosDoRegistro
  /** Rejeita se não guardar. Depois de guardar, quem usa sai da tela. */
  aoGuardar: (dados: DadosDoRegistro) => Promise<void>
  /** O que vem depois dos campos, como o botão de apagar. */
  children?: ReactNode
}

/** Os campos de um registro. Só a data e a hora são necessárias, e elas já vêm preenchidas. */
export function FormularioDoRegistro({ titulo, inicial, aoGuardar, children }: Props) {
  const { registro: textos, comum } = useTextos()
  const { grande } = useLetra()
  const [dados, setDados] = useState(inicial)
  const [situacao, setSituacao] = useState<'parada' | 'guardando' | 'falhou' | 'noFuturo'>('parada')
  const ocupado = useRef(false)
  const guardando = situacao === 'guardando'
  const { tema, dia, hora, detalhes, observacao } = dados

  const mudar = (mudanca: Partial<DadosDoRegistro>) =>
    setDados((atuais) => ({ ...atuais, ...mudanca }))

  /** Uma escolha por grupo. Tocar de novo na mesma desmarca. */
  const trocarDetalhe = (grupo: string, opcao: string) => {
    const { [grupo]: atual, ...outros } = detalhes
    mudar({ detalhes: atual === opcao ? outros : { ...outros, [grupo]: opcao } })
  }

  async function guardar() {
    if (ocupado.current) return
    // O momento que já veio preenchido sempre vale: o relógio do aparelho pode ter voltado desde então.
    const mudouMomento = dia !== inicial.dia || hora !== inicial.hora
    if (mudouMomento && aindaNaoChegou(dia, hora, new Date())) return setSituacao('noFuturo')
    ocupado.current = true
    setSituacao('guardando')
    try {
      await aoGuardar(dados)
    } catch {
      setSituacao('falhou')
      ocupado.current = false
    }
  }

  return (
    <TelaEmpilhada
      titulo={titulo}
      rodape={
        <>
          {situacao === 'noFuturo' && <MensagemDeErro texto={textos.noFuturo} />}
          {situacao === 'falhou' && <MensagemDeErro texto={comum.naoGuardou} />}
          <Botao
            rotulo={guardando ? comum.guardando : comum.guardar}
            ocupado={guardando}
            aoTocar={() => void guardar()}
          />
        </>
      }
    >
      <Cartao>
        <View style={[estilos.linha, grande && estilos.emColuna]}>
          <Figura nome={FIGURA_DO_TEMA[tema]} />
          {/* Com letra grande, “Alimentação” no tamanho de um título não caberia em 320 px. */}
          <Texto variante={grande ? 'rotulo' : 'secao'} cabecalho estilo={!grande && estilos.tema}>
            {textos.temas[tema]}
          </Texto>
        </View>
        <View style={estilos.momento}>
          {(['date', 'time'] as const).map((modo) => (
            <SeletorDeMomento
              key={modo}
              modo={modo}
              dia={dia}
              hora={hora}
              hoje={dataDe(new Date())}
              aoMudar={(mudanca) => {
                mudar(mudanca)
                setSituacao((atual) => (atual === 'noFuturo' ? 'parada' : atual))
              }}
            />
          ))}
        </View>
        <Texto variante="apoio" cor="textoSecundario">
          {textos.ajuda}
        </Texto>
      </Cartao>
      <Cartao>
        {Object.entries(DETALHES[tema]).map(([grupo, opcoes]) => (
          <Fichas
            key={grupo}
            rotulo={(textos.grupos[tema] as Record<string, string>)[grupo]!}
            opcoes={opcoes.map((valor) => ({
              valor,
              rotulo: (textos.detalhes[tema] as Record<string, Detalhes>)[grupo]![valor]!,
            }))}
            escolhida={detalhes[grupo] ?? ''}
            aoTocar={(opcao) => trocarDetalhe(grupo, opcao)}
          />
        ))}
        <Campo
          rotulo={textos.observacao}
          testID="campo-observacao"
          valor={observacao ?? ''}
          aoMudar={(texto) => mudar({ observacao: texto })}
          exemplo={textos.exemploDaObservacao}
          variasLinhas
          teclado={{ maxLength: TAMANHO_DA_OBSERVACAO }}
        />
      </Cartao>
      {children}
    </TelaEmpilhada>
  )
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: ESPACO.m },
  emColuna: { flexDirection: 'column', alignItems: 'flex-start' },
  tema: { flex: 1 },
  momento: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACO.m },
})

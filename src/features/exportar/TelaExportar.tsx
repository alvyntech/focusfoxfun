import Share from 'lucide-react-native/icons/share-2'
import { useRef, useState } from 'react'
import { View } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { dataDe, horaDe } from '@/domain/data'
import { nomeDaExportacao } from '@/domain/exportacao'
import { useRepositorios } from '@/features/banco/useRepositorios'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { usePreferencias } from '@/features/preferencias/PreferenciasProvider'
import { compartilharExportacao } from './arquivo'
import { montarArquivo } from './montarArquivo'

type Situacao = 'aviso' | 'confirmar' | 'gerando' | 'falhou' | 'terminou'

/** Primeiro o aviso, depois a confirmação. Antes dela, nada é lido do banco nem escrito em arquivo. */
export function TelaExportar() {
  const { exportar, comum } = useTextos()
  const { idioma } = useIdioma()
  const { preferencias } = usePreferencias()
  const { exportacao } = useRepositorios()
  const [situacao, setSituacao] = useState<Situacao>('aviso')
  const ocupado = useRef(false)
  const gerando = situacao === 'gerando'
  const confirmando = situacao === 'confirmar' || gerando || situacao === 'falhou'
  useAnuncioNoIOS(
    situacao === 'confirmar'
      ? exportar.confirmar.titulo
      : situacao === 'terminou'
        ? exportar.terminou
        : undefined,
  )

  async function gerar() {
    if (ocupado.current) return
    ocupado.current = true
    setSituacao('gerando')
    try {
      const agora = new Date()
      const conteudo = montarArquivo(await exportacao.ler(), preferencias, idioma, agora)
      await compartilharExportacao(conteudo, nomeDaExportacao(dataDe(agora), horaDe(agora)))
      setSituacao('terminou')
    } catch {
      setSituacao('falhou')
    } finally {
      ocupado.current = false
    }
  }

  return (
    <TelaEmpilhada titulo={exportar.titulo}>
      <Texto>{exportar.oQueE}</Texto>
      <Cartao>
        <Texto variante="secao" cabecalho>
          {exportar.oQueVai.titulo}
        </Texto>
        {exportar.oQueVai.itens.map((item) => (
          <Texto key={item}>{item}</Texto>
        ))}
      </Cartao>
      <Cartao>
        <Texto variante="secao" cabecalho>
          {exportar.aviso.titulo}
        </Texto>
        <Texto>{exportar.aviso.texto}</Texto>
        <Texto variante="apoio" cor="textoSecundario">
          {exportar.aviso.idioma}
        </Texto>
        {!confirmando && (
          <Botao
            tipo="secundario"
            rotulo={comum.continuar}
            aoTocar={() => setSituacao('confirmar')}
          />
        )}
      </Cartao>

      {/* Na própria tela, e não em um diálogo: no iPhone, a folha de compartilhamento não abre por cima de
          um que está fechando. */}
      <View accessibilityLiveRegion="polite">
        {confirmando && (
          <Cartao>
            <Texto variante="secao" cabecalho>
              {exportar.confirmar.titulo}
            </Texto>
            <Texto>{exportar.confirmar.descricao}</Texto>
            {situacao === 'falhou' && <MensagemDeErro texto={exportar.falhou} />}
            <Botao
              icone={Share}
              rotulo={gerando ? exportar.confirmar.gerando : exportar.confirmar.gerar}
              ocupado={gerando}
              aoTocar={() => void gerar()}
            />
            <Botao
              tipo="texto"
              rotulo={comum.cancelar}
              desativado={gerando}
              aoTocar={() => setSituacao('aviso')}
            />
          </Cartao>
        )}
        {situacao === 'terminou' && <Texto>{exportar.terminou}</Texto>}
      </View>
    </TelaEmpilhada>
  )
}

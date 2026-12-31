import Pencil from 'lucide-react-native/icons/pencil'
import { useState } from 'react'
import { View } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { useTextos } from '@/features/idioma/useTextos'
import { DialogoDoPerfil } from './DialogoDoPerfil'
import { usePerfil } from './usePerfil'

/** O perfil em Ajustes. */
export function CartaoDoPerfil() {
  const { perfil: textos } = useTextos()
  const { apelido, faixa } = usePerfil().perfil
  const [aberto, setAberto] = useState(false)
  const [atualizado, setAtualizado] = useState(false)
  useAnuncioNoIOS(atualizado ? textos.atualizado : undefined)

  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {textos.titulo}
      </Texto>
      <Texto variante="rotulo">{apelido ?? textos.semApelido}</Texto>
      <Texto>{textos.faixas[faixa]}</Texto>
      {atualizado && (
        <View accessibilityLiveRegion="polite">
          <Texto variante="apoio" cor="positivo">
            {textos.atualizado}
          </Texto>
        </View>
      )}
      <Botao
        tipo="secundario"
        icone={Pencil}
        rotulo={textos.mudar}
        aoTocar={() => {
          setAtualizado(false)
          setAberto(true)
        }}
      />
      {aberto && (
        <DialogoDoPerfil
          aoFechar={() => setAberto(false)}
          aoGuardar={() => {
            setAberto(false)
            setAtualizado(true)
          }}
        />
      )}
    </Cartao>
  )
}

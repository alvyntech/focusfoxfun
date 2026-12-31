import { useRouter } from 'expo-router'
import { View } from 'react-native'

import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'
import { useAvisoDoDiario } from './aviso'
import { BotoesDosTemas } from './BotoesDosTemas'

export function TelaDiario() {
  const router = useRouter()
  const { diario, registro } = useTextos()
  const aviso = useAvisoDoDiario()
  useAnuncioNoIOS(aviso ? registro[aviso] : undefined)

  return (
    <TelaDeAba titulo={diario.titulo}>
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
          aoEscolher={(tema) => router.navigate({ pathname: '/novo-registro', params: { tema } })}
        />
      </Cartao>
    </TelaDeAba>
  )
}

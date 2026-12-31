import { useRouter } from 'expo-router'
import Share from 'lucide-react-native/icons/share-2'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { CartaoDeApagar } from '@/features/apagar/CartaoDeApagar'
import { CartaoDaCopia } from '@/features/copia/CartaoDaCopia'
import { CartaoDoIdioma } from '@/features/idioma/CartaoDoIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { CartaoDoPerfil } from '@/features/perfil/CartaoDoPerfil'
import { CartaoDoLembrete } from '@/features/piloto/pecas'
import { CartaoDoConforto } from './CartaoDoConforto'

export function TelaAjustes() {
  const router = useRouter()
  const { ajustes, exportar, privacidade } = useTextos()

  return (
    <TelaEmpilhada titulo={ajustes.titulo}>
      <CartaoDoPerfil />
      <CartaoDoIdioma />
      <CartaoDoConforto />
      <CartaoDoLembrete />
      <CartaoDaCopia />
      <Cartao>
        <Texto variante="secao" cabecalho>
          {privacidade.titulo}
        </Texto>
        {privacidade.paragrafos.map((paragrafo) => (
          <Texto key={paragrafo}>{paragrafo}</Texto>
        ))}
        <Botao
          tipo="secundario"
          icone={Share}
          rotulo={exportar.titulo}
          aoTocar={() => router.navigate('/exportar')}
        />
      </Cartao>
      <CartaoDeApagar />
    </TelaEmpilhada>
  )
}

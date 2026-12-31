import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { CartaoDeApagar } from '@/features/apagar/CartaoDeApagar'
import { CartaoDaCopia } from '@/features/copia/CartaoDaCopia'
import { CartaoDoIdioma } from '@/features/idioma/CartaoDoIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { CartaoDoPerfil } from '@/features/perfil/CartaoDoPerfil'

// O perfil e o idioma já valem. O resto é provisório, até a #33.
export function TelaAjustes() {
  const { ajustes } = useTextos()

  return (
    <TelaEmpilhada titulo={ajustes.titulo}>
      <CartaoDoPerfil />
      <CartaoDoIdioma />
      <CartaoDaCopia />
      <Cartao>
        <Texto cor="textoSecundario">{ajustes.emBreve}</Texto>
      </Cartao>
      <CartaoDeApagar />
    </TelaEmpilhada>
  )
}

import Blocks from 'lucide-react-native/icons/blocks'
import BookOpen from 'lucide-react-native/icons/book-open'
import FileText from 'lucide-react-native/icons/file-text'
import House from 'lucide-react-native/icons/house'
import NotebookPen from 'lucide-react-native/icons/notebook-pen'

/** As abas, na ordem da barra. `rota` é o nome do arquivo em `app/(abas)/`. */
export const ABAS = [
  { rota: 'index', nome: 'inicio', icone: House },
  { rota: 'juntos', nome: 'juntos', icone: Blocks },
  { rota: 'microaulas', nome: 'microaulas', icone: BookOpen },
  { rota: 'diario', nome: 'diario', icone: NotebookPen },
  { rota: 'resumo', nome: 'resumo', icone: FileText },
] as const

const { defineConfig, globalIgnores } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const prettierConfig = require('eslint-config-prettier/flat')

const SO_O_DOMINIO =
  'src/domain/ só importa de src/domain/. Receba por parâmetro o que vier de fora.'

// Fora do domínio não se importa nada, em vez de listar o que é proibido: assim uma biblioteca
// nova já nasce barrada.
const pacotesProibidos = (permitidos) => [
  'error',
  { patterns: [{ regex: `^(?!\\.{1,2}(/|$)|@/domain/${permitidos})`, message: SO_O_DOMINIO }] },
]

const SO_OS_DADOS =
  'Só src/data/ toca no banco e no cofre. Nas telas, use useRepositorios(), de src/features/banco/.'

const SO_EM_LOCALES =
  'O texto da interface fica em src/locales/, nos três idiomas. Na tela, leia com useTextos().'

const TEM_LETRA = 'value=/[A-Za-zÀ-ÿ]/'
const PROPS_COM_TEXTO =
  'JSXAttribute[name.name=/^(rotulo|titulo|ajuda|dica|erro|exemplo|texto|textoFechar|nomeAcessivel|accessibilityLabel|accessibilityHint|placeholder)$/]'
const MOLDE_COM_LETRA = 'TemplateLiteral:has(TemplateElement[value.raw=/[A-Za-zÀ-ÿ]/])'

module.exports = defineConfig([
  globalIgnores([
    '.claude/**',
    'docs/**',
    '.expo/**',
    'dist/**',
    'ios/**',
    'android/**',
    'expo-env.d.ts',
  ]),
  expoConfig,
  {
    files: ['*.config.js'],
    languageOptions: { globals: { __dirname: 'readonly' } },
  },
  {
    files: ['app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}'],
    ignores: ['src/data/**', 'src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '^expo-(sqlite|secure-store)(/|$)', message: SO_OS_DADOS }] },
      ],
    },
  },
  {
    files: ['app/**/*.tsx', 'src/**/*.tsx'],
    // A tela interna não chega às famílias.
    ignores: ['**/*.test.tsx', 'src/domain/**', 'src/features/componentes/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          `JSXText[${TEM_LETRA}]`,
          `:matches(JSXElement, JSXFragment) > JSXExpressionContainer > Literal[${TEM_LETRA}]`,
          `:matches(JSXElement, JSXFragment) > JSXExpressionContainer > ${MOLDE_COM_LETRA}`,
          `:matches(JSXElement, JSXFragment) > JSXExpressionContainer > :matches(ConditionalExpression, LogicalExpression) > Literal[${TEM_LETRA}]`,
          `${PROPS_COM_TEXTO} Literal[${TEM_LETRA}]`,
          `${PROPS_COM_TEXTO} ${MOLDE_COM_LETRA}`,
        ].map((selector) => ({ selector, message: SO_EM_LOCALES })),
      ],
    },
  },
  {
    files: ['src/domain/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    rules: {
      'no-restricted-imports': pacotesProibidos(''),
      // Pega os caminhos relativos que saem da pasta. Os pacotes ficam com a regra de cima.
      'import/no-restricted-paths': [
        'error',
        {
          basePath: __dirname,
          zones: [
            {
              target: './src/domain',
              from: '.',
              except: ['./src/domain', './node_modules'],
              message: SO_O_DOMINIO,
            },
          ],
        },
      ],
      // As outras formas de importar, e JSX, que traz o React sem um import escrito.
      'no-restricted-syntax': [
        'error',
        ...[
          'ImportExpression',
          'TSImportType',
          'TSImportEqualsDeclaration',
          "CallExpression[callee.name='require']",
          'JSXElement',
          'JSXFragment',
        ].map((selector) => ({ selector, message: SO_O_DOMINIO })),
      ],
    },
  },
  {
    files: ['src/domain/**/*.test.ts'],
    rules: {
      'no-restricted-imports': pacotesProibidos('|vitest$'),
    },
  },
  prettierConfig,
])

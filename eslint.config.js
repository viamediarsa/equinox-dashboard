import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import prettier from 'eslint-plugin-prettier'
import prettierConfig from 'eslint-config-prettier'
import globals from 'globals'

export default tseslint.config(
	{ ignores: ['dist/**', 'node_modules/**'] },
	js.configs.recommended,
	...tseslint.configs.recommended,
	prettierConfig,
	{
		files: ['**/*.{ts,tsx,js}'],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
			globals: { ...globals.browser, ...globals.node },
		},
		plugins: {
			'react-hooks': reactHooks,
			prettier,
		},
		rules: {
			'prettier/prettier': 'error',

			// No `any`: type it properly, or use `unknown` and narrow it.
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],

			'react-hooks/rules-of-hooks': 'error',
			'react-hooks/exhaustive-deps': 'warn',

			'no-console': 'warn',
		},
	},
	{
		// The Express server logs to the console on purpose.
		files: ['server/**/*.js'],
		rules: { 'no-console': 'off' },
	},
	{
		// Components only render. State, effects and Redux belong in the container.
		// `import type` is fine: components render the domain types they are given.
		// shadcn/ui primitives in components/ui are third-party code and keep their own hooks.
		files: ['src/components/**/*.tsx'],
		ignores: ['src/components/ui/**'],
		rules: {
			'@typescript-eslint/no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: 'react',
							importNames: [
								'useState',
								'useEffect',
								'useReducer',
								'useCallback',
								'useMemo',
								'useRef',
							],
							message:
								'Components only render. Put state and logic in the container.',
						},
						{
							name: 'react-redux',
							message: 'Components only render. Use Redux in the container.',
						},
					],
					patterns: [
						{
							group: ['@/redux/*', '@/api/*', '@/hooks/*'],
							allowTypeImports: true,
							message:
								'Components only render. Use Redux, the API and hooks from the container.',
						},
					],
				},
			],
		},
	}
)

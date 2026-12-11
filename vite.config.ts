import { defineConfig, type ViteUserConfig } from 'vite-plus';

export default defineConfig<ViteUserConfig>({
    "pack": {
        "entry": {
            "index": "src/index.ts",
            "codes": "src/codes.ts",
            "serialize": "src/serialize.ts"
        },
        "format": [
            "esm"
        ],
        "platform": "neutral",
        "fixedExtension": false,
        "dts": {
            "tsconfig": "tsconfig.dts.json",
            "sourcemap": false
        },
        "clean": true,
        "sourcemap": false,
        "target": "es2022",
        "tsconfig": "tsconfig.build.json"
    },
    "test": {
        "environment": "node",
        "include": [
            "tests/**/*.test.ts"
        ],
        "testTimeout": 30000,
        "hookTimeout": 30000
    },
    "fmt": {
        "useTabs": false,
        "tabWidth": 4,
        "printWidth": 100,
        "endOfLine": "lf",
        "insertFinalNewline": true,
        "singleQuote": true,
        "jsxSingleQuote": false,
        "quoteProps": "as-needed",
        "trailingComma": "es5",
        "semi": true,
        "arrowParens": "avoid",
        "bracketSpacing": true,
        "bracketSameLine": false,
        "singleAttributePerLine": false,
        "objectWrap": "preserve",
        "proseWrap": "preserve",
        "embeddedLanguageFormatting": "auto",
        "htmlWhitespaceSensitivity": "css",
        "vueIndentScriptAndStyle": false,
        "sortPackageJson": false,
        "sortImports": {
            "groups": [
                "builtin",
                "external",
                "workspace",
                [
                    "custom0",
                    "internal"
                ],
                [
                    "parent",
                    "sibling",
                    "index"
                ]
            ],
            "customGroups": [
                {
                    "groupName": "custom0",
                    "elementNamePattern": [
                        "@tochii/**"
                    ]
                },
                {
                    "groupName": "workspace",
                    "elementNamePattern": [
                        "@tochii/**",
                        "errors",
                        "errors/**"
                    ]
                }
            ],
            "internalPattern": [
                "~/",
                "@/"
            ],
            "newlinesBetween": true,
            "sortPackageJson": false
        },
        "ignorePatterns": [
            "**/node_modules/**",
            "**/.git/**",
            "**/.dbx/**",
            "**/dist/**",
            "**/build/**",
            "**/out/**",
            "**/coverage/**",
            "**/.turbo/**",
            "**/.yarn/**",
            "**/.next/**",
            "**/.cache/**",
            "**/.output/**",
            "**/.vite/**",
            "**/.vite-hooks/_/**",
            "**/.vscode/**",
            "**/.nyc_output/**",
            "**/*.tsbuildinfo",
            "**/*.lock",
            "**/.nuxt/**",
            "**/.svelte-kit/**",
            "**/*.yml",
            "**/*.yaml",
            "**/*.min.*",
            "/vite.config.ts",
            "**/.generated/**",
            "**/generated/**",
            "*.json",
            "**/tsconfig*.json",
            "**/CHANGELOG.md"
        ]
    },
    "lint": {
        "ignorePatterns": [
            "**/node_modules/**",
            "**/.git/**",
            "**/.dbx/**",
            "**/dist/**",
            "**/build/**",
            "**/out/**",
            "**/coverage/**",
            "**/.turbo/**",
            "**/.yarn/**",
            "**/.next/**",
            "**/.cache/**",
            "**/.output/**",
            "**/.vite/**",
            "**/.vite-hooks/_/**",
            "**/.vscode/**",
            "**/.nyc_output/**",
            "**/*.tsbuildinfo",
            "**/*.lock",
            "**/.nuxt/**",
            "**/.svelte-kit/**",
            "**/*.min.*",
            "**/.generated/**",
            "**/generated/**"
        ],
        "rules": {
            "jsx-a11y/alt-text": "off",
            "jsx-a11y/aria-props": "off",
            "jsx-a11y/click-events-have-key-events": "off",
            "react/button-has-type": "off",
            "react/react-in-jsx-scope": "off",
            "react/exhaustive-deps": "off",
            "typescript/no-empty-object-type": "off",
            "typescript/no-explicit-any": "off",
            "typescript/no-non-null-assertion": "off",
            "typescript/no-useless-empty-export": "off",
            "eqeqeq": "warn",
            "import/no-duplicates": "warn",
            "no-alert": "warn",
            "no-case-declarations": "off",
            "no-console": "off",
            "no-constant-condition": "off",
            "no-control-regex": "off",
            "no-debugger": "warn",
            "no-inner-declarations": "off",
            "no-return-assign": "off",
            "no-unused-vars": "warn",
            "no-useless-escape": "off",
            "no-var": "warn",
            "prefer-const": "warn",
            "prefer-exponentiation-operator": "off",
            "prefer-template": "off",
            "unicorn/no-static-only-class": "off",
            "unicorn/prefer-node-protocol": "off"
        }
    }
});

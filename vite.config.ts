import { DEFAULT_FMT_IGNORE_PATTERNS, DEFAULT_LINT_IGNORE_PATTERNS } from '@deltabox/toolchain';
import { dbx, viteFmt, viteLint } from '@deltabox/toolchain/vite';
import { defineConfig } from 'vite-plus';

const NUGET_WORKFLOW = ensureNugetReleaseWorkflow();

export default defineConfig({
    plugins: [
        dbx({
            toolchain: {
                project: {
                    type: 'project',
                    name: 'errors',
                    scope: '@tochii',
                    author: 'T0chi',
                    license: 'MIT',
                    repo: 'https://github.com/tochiResources/errors',
                    nodeVersion: '22',
                    packageManager: 'yarn',
                    packageManagerVersion: '4.17.1',
                },
                changelog: {
                    vscode: true,
                    commitlint: {
                        scopes: ['errors', 'ci', 'release', 'deps', 'deps-dev'],
                    },
                },
                ci: {
                    // Pin `voidzero-dev/setup-vp` (Dependabot can't edit generated workflows).
                    tokens: { setupVpVersion: 'v1.23.2' },
                    sync: true,
                    issues: true,
                    ci: {
                        pullRequestBranches: [
                            'main',
                            'dev',
                            'release/**',
                            'feat/**',
                            'feature/**',
                            'fix/**',
                            'chore/**',
                            'dependabot/**',
                        ],
                    },
                    changelog: {
                        branches: { dev: 'dev' },
                    },
                    dependabot: {
                        updates: [
                            { ecosystem: 'github-actions' },
                            { ecosystem: 'npm' },
                            // The C# package (`TochiRes.Errors`).
                            {
                                ecosystem: 'nuget',
                                directory: '/csharp',
                                // NuGet PRs default to a plain `Bump ...` title, which fails commitlint.
                                commitMessage: { prefix: 'chore', includeScope: true },
                            },
                        ],
                        groups: {
                            'version-updates': {
                                'applies-to': 'version-updates',
                                patterns: ['*'],
                            },
                        },
                        security: {
                            vulnerabilities: { severity: 'all' },
                            pr: { strategy: 'grouped' },
                            workflow: true,
                        },
                    },
                    release: {
                        extra: {
                            permissions: {
                                contents: 'write',
                                'pull-requests': 'write',
                                'id-token': 'write',
                                actions: 'write',
                            },
                            concurrency: { group: 'release', 'cancel-in-progress': false },
                        },
                        publish: {
                            npm: {
                                access: 'public',
                                provenance: true,
                                // Use npm trusted publishing instead of an NPM_TOKEN.
                                tokenSecret: '',
                                environment: 'release',
                                command: [
                                    'npm install -g npm@^11.15.1',
                                    'yarn pack --out package.tgz',
                                    'if npm publish package.tgz --access public; then',
                                    '  echo "Published to npm."',
                                    'else',
                                    '  echo "::warning::Direct publish failed; falling back to a staged publish."',
                                    '  npm stage publish package.tgz --access public',
                                    'fi',
                                ].join('\n'),
                            },
                            githubRelease: {
                                environment: 'release',
                            },
                        },
                        steps: {
                            job: 'publish',
                            after: [
                                {
                                    name: 'Dispatch NuGet publish',
                                    env: { GH_TOKEN: '${{ secrets.GITHUB_TOKEN }}' },
                                    run: 'gh workflow run nuget.yml --ref "v${{ steps.release.outputs.version }}"',
                                },
                            ],
                        },
                    },
                    custom: {
                        nuget: NUGET_WORKFLOW,
                    },
                },
            },
        }),
    ],
    fmt: viteFmt({
        oxc: {
            tabWidth: 4,
            ignorePatterns: [
                ...DEFAULT_FMT_IGNORE_PATTERNS,
                '**/.generated/**',
                '**/generated/**',
                '*.json',
                '**/tsconfig*.json',
                '**/CHANGELOG.md',
            ],
            sortImports: {
                groups: [
                    'builtin',
                    'external',
                    ['custom0', 'internal'],
                    ['parent', 'sibling', 'index'],
                ],
                internalPattern: ['~/', '@/'],
                newlinesBetween: true,
                customGroups: [{ groupName: 'custom0', elementNamePattern: ['@tochii/**'] }],
            },
        },
    }),
    lint: viteLint({
        oxc: {
            ignorePatterns: [
                ...DEFAULT_LINT_IGNORE_PATTERNS,
                '**/.generated/**',
                '**/generated/**',
            ],
            rules: {
                'typescript/no-empty-object-type': 'off',
                'typescript/no-useless-empty-export': 'off',
                'unicorn/no-static-only-class': 'off',
                'no-unused-vars': 'warn',
                'no-case-declarations': 'off',
                'typescript/no-non-null-assertion': 'off',
                'unicorn/prefer-node-protocol': 'off',
                'prefer-template': 'off',
                'no-return-assign': 'off',
                'typescript/no-explicit-any': 'off',
            },
        },
    }),
    resolve: { tsconfigPaths: true },
    pack: {
        entry: {
            index: 'src/index.ts',
            codes: 'src/codes.ts',
            serialize: 'src/serialize.ts',
        },
        format: ['esm'],
        platform: 'neutral',
        fixedExtension: false,
        deps: { neverBundle: [/^node:/] },
        dts: { tsconfig: 'tsconfig.dts.json', sourcemap: false },
        clean: true,
        sourcemap: false,
        target: 'es2022',
        tsconfig: 'tsconfig.build.json',
    },
    test: {
        environment: 'node',
        include: ['tests/**/*.test.ts'],
        testTimeout: 30_000,
        hookTimeout: 30_000,
    },
    run: {
        tasks: {
            'build:root': { command: 'vp pack' },
            'test:root': { command: 'vp test run' },
            'typecheck:root': { command: 'tsc -p tsconfig.build.json --noEmit' },
        },
    },
});

function ensureNugetReleaseWorkflow() {
    return `name: Publish NuGet
on:
  workflow_dispatch: null

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v7
        with:
          fetch-depth: 0

      - name: Setup .NET
        uses: actions/setup-dotnet@v6
        with:
          dotnet-version: '10.0.x'

      - name: Validate tag matches package.json
        run: |
          version="$(node -p "require('./package.json').version")"
          if [ "$GITHUB_REF_NAME" != "v$version" ]; then
            echo "::error::Tag $GITHUB_REF_NAME does not match package.json version $version"
            exit 1
          fi

      - name: Pack
        run: dotnet pack csharp/TochiRes.Errors.csproj -c Release -o artifacts

      - name: Upload package artifact
        uses: actions/upload-artifact@v7
        with:
          name: nuget-package
          path: artifacts/*

  publish-nuget-org:
    name: Publish to NuGet.org
    needs: pack
    runs-on: ubuntu-latest
    environment: release
    permissions:
      contents: read
      id-token: write

    steps:
      - name: Setup .NET
        uses: actions/setup-dotnet@v6
        with:
          dotnet-version: '10.0.x'

      - name: Download package artifact
        uses: actions/download-artifact@v8
        with:
          name: nuget-package
          path: artifacts

      - name: NuGet login (OIDC)
        id: login
        uses: NuGet/login@v1
        with:
          user: \${{ secrets.NUGET_USER }}

      - name: Push to NuGet.org
        run: dotnet nuget push artifacts/*.nupkg --api-key "\${{ steps.login.outputs.NUGET_API_KEY }}" --source https://api.nuget.org/v3/index.json --skip-duplicate
`;
}


# Alg26 - Compilador

## Sobre o projeto

O Alg26 é um compilador desenvolvido como trabalho prático da disciplina de Compiladores, com o objetivo de implementar as etapas de análise léxica, sintática e semântica da linguagem Alg26.

O sistema possui uma interface gráfica que permite escrever códigos-fonte, realizar a compilação e visualizar os resultados de cada etapa da análise.

## Tecnologias utilizadas

- **C:** implementação das estruturas e operações do compilador.
- **Flex:** implementação do analisador léxico.
- **Bison:** implementação do analisador sintático LALR(1).
- **React:** desenvolvimento da interface gráfica.
- **TypeScript:** desenvolvimento e tipagem do frontend.
- **Electron:** integração entre a interface gráfica e o compilador.
- **Vite:** ambiente de desenvolvimento do frontend.
- **React Flow:** visualização gráfica da árvore sintática abstrata (AST).
- **Dagre:** organização dos nós da árvore sintática.
- **Graphviz:** geração do autômato de itens do analisador sintático.

## Funcionalidades

- Editor de código-fonte Alg26.
- Análise léxica utilizando Flex.
- Análise sintática LALR(1) utilizando Bison.
- Análise semântica.
- Destaque de sintaxe baseado nos tokens reconhecidos pelo Flex.
- Visualização dos tokens identificados.
- Visualização gráfica e interativa da AST.
- Visualização da tabela de símbolos.
- Visualização das ações do analisador LALR(1).
- Acompanhamento passo a passo dos deslocamentos e reduções.
- Identificação de erros léxicos, sintáticos e semânticos.
- Visualização dos resultados em formato JSON.

## Estrutura do projeto

```text
Alg26/
├── compiler/
│   ├── include/
│   ├── src/
│   ├── build/
│   └── Makefile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   └── package.json
├── electron/
│   ├── main.cjs
│   ├── preload.cjs
│   └── lalrTrace.cjs
├── tests/
│   ├── inputs/
│   └── outputs/
├── package.json
└── README.md
```

## 1. Pré-requisitos

Recomenda-se executar o projeto em um ambiente Linux Ubuntu ou utilizando o WSL2 no Windows.

As seguintes ferramentas são necessárias:

- Git
- GCC
- Make
- Flex
- Bison
- Node.js 24 LTS
- npm
- Graphviz
- jq

### 1.1. Instalação do WSL

Caso esteja utilizando Windows e ainda não possua o WSL instalado, execute o seguinte comando no PowerShell como administrador:

```powershell
wsl --install -d Ubuntu
```

Reinicie o computador, caso solicitado, e abra o terminal do Ubuntu.

Para executar a interface gráfica pelo WSL, é necessário possuir suporte ao WSLg.

Caso necessário, atualize o WSL pelo PowerShell:

```powershell
wsl --update
```

Usuários que já utilizam Linux podem ignorar esta etapa.

### 1.2. Instalação das dependências do compilador

No terminal do Ubuntu, execute:

```bash
sudo apt update
```

```bash
sudo apt install -y git curl build-essential flex bison graphviz jq
```

Verifique se as ferramentas foram instaladas corretamente:

```bash
gcc --version
make --version
flex --version
bison --version
```

### 1.3. Instalação do Node.js

Caso ainda não possua o Node.js instalado, recomenda-se utilizar o NVM.

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

Carregue as configurações do terminal:

```bash
source ~/.bashrc
```

Instale o Node.js:

```bash
nvm install 24
nvm use 24
```

Verifique a instalação:

```bash
node --version
npm --version
```

## 2. Configuração do projeto

### 2.1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

Substitua `URL_DO_REPOSITORIO` pelo endereço do repositório no GitHub.

Acesse a pasta do projeto:

```bash
cd Alg26
```

### 2.2. Instalar as dependências do Electron

Na raiz do projeto, execute:

```bash
npm install
```

### 2.3. Instalar as dependências do frontend

Ainda na raiz do projeto, execute:

```bash
npm --prefix frontend install
```

As bibliotecas necessárias serão instaladas automaticamente a partir dos arquivos `package.json`.

Não é necessário instalar individualmente as bibliotecas do React, Electron ou React Flow.

## 3. Compilação do projeto

Para gerar o executável do compilador, execute:

```bash
npm run build:compiler
```

Alternativamente, é possível utilizar diretamente o Makefile:

```bash
make -C compiler
```

O executável será gerado em:

```text
compiler/build/alg26
```

Durante a compilação, também serão gerados os arquivos do analisador léxico, do analisador sintático e do autômato de itens.

## 4. Executando a aplicação

Na raiz do projeto, execute:

```bash
npm run dev
```

Esse comando inicializa o ambiente de desenvolvimento do frontend e abre a interface gráfica através do Electron.

Para encerrar a execução, utilize:

```text
Ctrl + C
```

## 5. Como utilizar o sistema

Após abrir a aplicação:

1. Digite um programa na linguagem Alg26 no editor de código.
2. Clique no botão **Compilar**.
3. Aguarde a execução das análises léxica, sintática e semântica.
4. Utilize as abas do painel de resultados para visualizar as informações geradas.

### Abas disponíveis

| Aba | Descrição |
| --- | --- |
| Tokens | Exibe os tokens reconhecidos pelo analisador léxico. |
| AST | Exibe a árvore sintática abstrata de forma gráfica e interativa. |
| Símbolos | Exibe os identificadores declarados e seus respectivos tipos. |
| LALR(1) | Exibe os deslocamentos, reduções, estados e transições GOTO realizados pelo analisador sintático. |
| Erros | Exibe os erros encontrados durante a compilação. |
| JSON | Exibe os resultados estruturados da compilação. |

A aba LALR(1) permite visualizar todas as ações em formato de tabela ou acompanhar individualmente cada passo da análise sintática.

## 6. Exemplo de programa Alg26

```text
PROGRAMA

    INTEIRO x, y.
    REAL media.

    x := 10.
    y := 20.

    media := (x + y) / 2,0.

    ESCREVA "Media: ", media.

FIMPROG
```

O programa acima declara duas variáveis inteiras e uma variável real, realiza operações aritméticas e apresenta um comando de saída.

Ao compilar esse código, o sistema deverá indicar sucesso nas três etapas de análise.

O compilador realiza a análise do código-fonte, mas não executa o programa Alg26.

## 7. Utilizando o compilador pelo terminal

Também é possível utilizar o compilador diretamente pelo terminal, sem abrir a interface gráfica.

### Compilar um arquivo

```bash
./compiler/build/alg26 tests/inputs/teste_lalr.alg
```

### Executar somente a análise léxica

```bash
./compiler/build/alg26 --lexico tests/inputs/teste_lalr.alg
```

### Visualizar a árvore sintática

```bash
./compiler/build/alg26 --ast tests/inputs/teste_lalr.alg
```

### Visualizar a tabela de símbolos

```bash
./compiler/build/alg26 --simbolos tests/inputs/teste_lalr.alg
```

### Visualizar as ações do Bison

```bash
./compiler/build/alg26 --debug tests/inputs/teste_lalr.alg
```

### Visualizar os resultados completos

```bash
./compiler/build/alg26 --completo tests/inputs/teste_lalr.alg
```

### Exportar os resultados em JSON

```bash
./compiler/build/alg26 --json tests/inputs/teste_lalr.alg
```

Para formatar a saída JSON:

```bash
./compiler/build/alg26 --json tests/inputs/teste_lalr.alg | jq .
```

Para salvar os resultados em um arquivo:

```bash
mkdir -p tests/outputs
```

```bash
./compiler/build/alg26 --json tests/inputs/teste_lalr.alg > tests/outputs/resultado.json
```

## 8. Visualização do autômato LALR(1)

Durante a compilação, o Bison gera arquivos contendo informações sobre a gramática e os estados do analisador sintático.

Para consultar as produções, os estados e as transições:

```bash
less compiler/build/sintatico.output
```

Para gerar uma representação gráfica do autômato em PDF:

```bash
make -C compiler afd
```

Alternativamente:

```bash
dot -Tpdf compiler/build/afd.dot -o compiler/build/afd.pdf
```

## 9. Executando a versão de produção

Para compilar o frontend e o compilador:

```bash
npm run build
```

Para executar a aplicação compilada:

```bash
npm start
```

## 10. Recompilando o projeto

Caso sejam realizadas alterações nos arquivos do compilador, execute:

```bash
make -C compiler
```

Caso seja necessário remover os arquivos gerados e realizar uma compilação completa:

```bash
make -C compiler clean
make -C compiler
```

## 11. Arquitetura do sistema

O compilador e a interface gráfica estão organizados em um único repositório.

O código-fonte é enviado pela interface React ao Electron, que executa o compilador desenvolvido em C.

O Flex realiza a análise léxica, enquanto o Bison realiza a análise sintática LALR(1). Após essas etapas, são realizadas a construção da tabela de símbolos e a análise semântica.

Os resultados são retornados em formato JSON e apresentados na interface gráfica.

```text
Código-fonte Alg26
        |
        v
Interface React + TypeScript
        |
        v
Electron
        |
        v
Analisador Léxico - Flex
        |
        v
Analisador Sintático - Bison
        |
        v
Árvore Sintática Abstrata (AST)
        |
        v
Tabela de Símbolos
        |
        v
Analisador Semântico
        |
        v
Resultado JSON
        |
        v
Interface Gráfica
```

A comunicação entre o frontend e o compilador ocorre localmente através do Electron, utilizando IPC e os fluxos de entrada e saída do processo.

Não é necessário configurar uma API REST, um servidor backend separado ou um banco de dados.

Todas as operações de reconhecimento léxico e sintático são realizadas pelo Flex e pelo Bison. A interface gráfica é responsável pela apresentação dos resultados.

## 12. Resumo dos comandos

Após instalar os pré-requisitos e clonar o repositório, basta executar:

```bash
cd Alg26

npm install

npm --prefix frontend install

npm run build:compiler

npm run dev
```

## Contexto acadêmico

Projeto desenvolvido para a disciplina CTCO06 - Compiladores, da Universidade Federal de Itajubá (UNIFEI).

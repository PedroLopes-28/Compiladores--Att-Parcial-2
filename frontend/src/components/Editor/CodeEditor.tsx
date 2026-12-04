
import { useMemo, useRef } from "react";

import type {
    KeyboardEvent,
    UIEvent
} from "react";

import {
    FileCode,
    CircleAlert
} from "lucide-react";

import type {
    ErroCompilacao,
    Token
} from "../../types/compiler";

import {
    gerarSegmentos
} from "../../utils/syntaxHighlight";

import "./CodeEditor.css";

interface CodeEditorProps {

    codigo: string;

    onChange: (codigo: string) => void;

    erros: ErroCompilacao[];

    tokens: Token[];

    compilando: boolean;
}

export default function CodeEditor({

    codigo,
    onChange,
    erros,
    tokens,
    compilando

}: CodeEditorProps) {

    const textareaRef =
        useRef<HTMLTextAreaElement>(null);

    const linhasRef =
        useRef<HTMLDivElement>(null);

    const highlightRef =
        useRef<HTMLPreElement>(null);

    const linhas = codigo.split("\n");

    const segmentos = useMemo(
        () => gerarSegmentos(codigo, tokens),
        [codigo, tokens]
    );

    const errosPorLinha =
        new Map<number, ErroCompilacao[]>();

    for (const erro of erros) {

        const existentes =
            errosPorLinha.get(erro.linha) ?? [];

        existentes.push(erro);

        errosPorLinha.set(
            erro.linha,
            existentes
        );
    }

    function atualizarScroll(
        textarea: HTMLTextAreaElement
    ) {

        if (linhasRef.current) {

            linhasRef.current.scrollTop =
                textarea.scrollTop;
        }

        if (highlightRef.current) {

            highlightRef.current.scrollTop =
                textarea.scrollTop;

            highlightRef.current.scrollLeft =
                textarea.scrollLeft;
        }
    }

    function sincronizarScroll(
        evento: UIEvent<HTMLTextAreaElement>
    ) {

        atualizarScroll(evento.currentTarget);
    }

    function tratarTeclado(
        evento: KeyboardEvent<HTMLTextAreaElement>
    ) {

        if (compilando)
            return;

        if (
            evento.key !== "Tab" ||
            evento.shiftKey
        ) {

            return;
        }

        evento.preventDefault();

        const textarea = evento.currentTarget;

        const inicio = textarea.selectionStart;

        const fim = textarea.selectionEnd;

        const indentacao = "    ";

        const novoCodigo =
            codigo.substring(0, inicio) +
            indentacao +
            codigo.substring(fim);

        onChange(novoCodigo);

        requestAnimationFrame(() => {

            textarea.focus();

            textarea.setSelectionRange(
                inicio + indentacao.length,
                inicio + indentacao.length
            );

            atualizarScroll(textarea);
        });
    }

    function selecionarLinha(numero: number) {

        const textarea = textareaRef.current;

        if (!textarea)
            return;

        if (
            numero < 1 ||
            numero > linhas.length
        ) {

            return;
        }

        let inicio = 0;

        for (let i = 0; i < numero - 1; i++) {

            inicio += linhas[i].length + 1;
        }

        const fim =
            inicio + linhas[numero - 1].length;

        textarea.focus();

        textarea.setSelectionRange(
            inicio,
            fim
        );

        textarea.scrollTop = Math.max(
            0,
            (numero - 1) * 24 -
            textarea.clientHeight / 2
        );

        atualizarScroll(textarea);
    }

    return (

        <section className="editor-panel">

            <div className="panel-title">

                <FileCode size={16} />

                <span>programa.alg</span>

                <span className="editor-language">
                    Alg26
                </span>

            </div>

            <div className="editor-container">

                <div
                    className="editor-gutter"
                    ref={linhasRef}
                >

                    {linhas.map((_, indice) => {

                        const numero = indice + 1;

                        const errosLinha =
                            errosPorLinha.get(numero);

                        const possuiErro =
                            !!errosLinha?.length;

                        return (

                            <div

                                key={numero}

                                className={
                                    possuiErro
                                        ? "editor-line line-error"
                                        : "editor-line"
                                }

                                onClick={() =>
                                    selecionarLinha(numero)
                                }

                                title={
                                    errosLinha
                                        ?.map(
                                            erro =>
                                                erro.mensagem
                                        )
                                        .join("\n")
                                }

                            >

                                {possuiErro && (

                                    <CircleAlert size={12} />

                                )}

                                <span>{numero}</span>

                            </div>
                        );
                    })}

                </div>

                <div className="editor-layers">

                    <pre

                        ref={highlightRef}

                        className="highlight-layer"

                        aria-hidden="true"

                    >

                        {segmentos.map(
                            (segmento, indice) => (

                                <span

                                    key={indice}

                                    className={
                                        segmento.classe
                                    }

                                >

                                    {segmento.texto}

                                </span>
                            )
                        )}

                        {"\n"}

                    </pre>

                    <textarea

                        ref={textareaRef}

                        className="source-editor"

                        value={codigo}

                        onChange={evento =>
                            onChange(evento.target.value)
                        }

                        onKeyDown={tratarTeclado}

                        onScroll={sincronizarScroll}

                        spellCheck={false}

                        autoComplete="off"

                        autoCorrect="off"

                        autoCapitalize="off"

                        readOnly={compilando}

                        wrap="off"

                        aria-label="Código-fonte Alg26"

                    />

                </div>

            </div>

            <div className="editor-footer">

                <span>
                    {linhas.length} linhas
                </span>

                <span>
                    {codigo.length} caracteres
                </span>

                <span>UTF-8</span>

            </div>

        </section>
    );
}

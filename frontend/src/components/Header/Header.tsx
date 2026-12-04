
import {
    CodeXml,
    Play,
    LoaderCircle
} from "lucide-react";

interface HeaderProps {

    compilando: boolean;

    onCompilar: () => void;
}

export default function Header({
    compilando,
    onCompilar
}: HeaderProps) {

    return (

        <header className="app-header">

            <div className="brand">

                <CodeXml size={28} />

                <div>

                    <h1>Alg26 IDE</h1>

                    <span>Compiler Front-end</span>

                </div>

            </div>

            <button
                className="compile-button"
                onClick={onCompilar}
                disabled={compilando}
            >

                {compilando ? (

                    <LoaderCircle
                        size={16}
                        className="spin"
                    />

                ) : (

                    <Play size={16} />

                )}

                {compilando
                    ? "Compilando..."
                    : "Compilar"}

            </button>

        </header>
    );
}

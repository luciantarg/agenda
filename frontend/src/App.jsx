import { useCallback, useEffect, useState } from "react";
import ContatoForm from "./components/ContatoForm.jsx";
import ListaContatos from "./components/ListaContatos.jsx";
import DuplicadoModal from "./components/DuplicadoModal.jsx";
import {
  adicionarTelefone,
  criarContato,
  listarContatos,
  verificarNome,
} from "./api.js";

export default function App() {
  const [contatos, setContatos] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState(null); // { tipo: "ok" | "erro", texto }
  // Quando há duplicidade: { novo, existentes, resolver }
  const [duplicidade, setDuplicidade] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setContatos(await listarContatos());
    } catch (e) {
      setMensagem({ tipo: "erro", texto: e.message });
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Abre o modal e devolve a decisão do usuário como uma Promise.
  const perguntarDuplicidade = (novo, existentes) =>
    new Promise((resolver) => setDuplicidade({ novo, existentes, resolver }));

  const decidir = (decisao) => {
    duplicidade.resolver(decisao);
    setDuplicidade(null);
  };

  // Retorna true se salvou (para o formulário limpar os campos).
  const cadastrar = async (novo) => {
    setEnviando(true);
    setMensagem(null);
    try {
      // 1) Verifica duplicidade apenas pelo nome.
      const { duplicado, existentes } = await verificarNome(novo.nome);

      if (duplicado) {
        const decisao = await perguntarDuplicidade(novo, existentes);

        if (decisao.acao === "cancelar") return false;

        if (decisao.acao === "adicionar") {
          // 2a) Usuário confirmou: novo telefone vai para o contato existente.
          await adicionarTelefone(decisao.id, novo.telefone);
          setMensagem({
            tipo: "ok",
            texto: "Telefone adicionado ao contato existente.",
          });
          await carregar();
          return true;
        }
        // 2b) Usuário recusou: segue para criar um novo contato normalmente.
      }

      await criarContato(novo);
      setMensagem({ tipo: "ok", texto: "Contato cadastrado com sucesso." });
      await carregar();
      return true;
    } catch (e) {
      setMensagem({ tipo: "erro", texto: e.message });
      return false;
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="container">
      <h1>Agenda de Contatos</h1>

      {mensagem && (
        <div className={`aviso ${mensagem.tipo}`}>{mensagem.texto}</div>
      )}

      <div className="colunas">
        <ContatoForm onSubmit={cadastrar} enviando={enviando} />
        <ListaContatos contatos={contatos} />
      </div>

      {duplicidade && (
        <DuplicadoModal
          novo={duplicidade.novo}
          existentes={duplicidade.existentes}
          onConfirmar={(id) => decidir({ acao: "adicionar", id })}
          onRecusar={() => decidir({ acao: "criar" })}
          onCancelar={() => decidir({ acao: "cancelar" })}
        />
      )}
    </main>
  );
}

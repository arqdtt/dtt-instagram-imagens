// Guarda os lançamentos no celular (AsyncStorage) e compartilha com todas as telas.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { hoje, type Lancamento, type Limites } from './finance';

const CHAVE = 'minhas-financas:v1';

type Dados = { tx: Lancamento[]; limites: Limites };

type Store = Dados & {
  carregado: boolean;
  mes: string; // mês aberto, "AAAA-MM"
  setMes: (ym: string) => void;
  salvar: (itens: Lancamento[]) => void; // cria ou altera
  apagar: (id: string) => void;
  setLimite: (cat: string, valor: number | null) => void;
  editandoId: string | null; // lançamento aberto para edição na aba Lançar
  setEditandoId: (id: string | null) => void;
};

const Ctx = createContext<Store | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState<Dados>({ tx: [], limites: {} });
  const [carregado, setCarregado] = useState(false);
  const [mes, setMes] = useState(hoje().slice(0, 7));
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const primeira = useRef(true);

  // Ao abrir o app: lê o que estava salvo.
  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((json) => {
        if (json) {
          const o = JSON.parse(json);
          setDados({ tx: Array.isArray(o.tx) ? o.tx : [], limites: o.limites ?? {} });
        }
      })
      .catch(() => {})
      .finally(() => setCarregado(true));
  }, []);

  // Sempre que algo muda: grava de novo no celular.
  useEffect(() => {
    if (!carregado) return;
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    AsyncStorage.setItem(CHAVE, JSON.stringify(dados)).catch(() => {});
  }, [dados, carregado]);

  const salvar = useCallback((itens: Lancamento[]) => {
    setDados((d) => {
      const ids = new Set(itens.map((i) => i.id));
      return { ...d, tx: d.tx.filter((t) => !ids.has(t.id)).concat(itens) };
    });
  }, []);

  const apagar = useCallback((id: string) => {
    setDados((d) => ({ ...d, tx: d.tx.filter((t) => t.id !== id) }));
  }, []);

  const setLimite = useCallback((cat: string, valor: number | null) => {
    setDados((d) => {
      const limites = { ...d.limites };
      if (valor && valor > 0) limites[cat] = valor;
      else delete limites[cat];
      return { ...d, limites };
    });
  }, []);

  const value = useMemo<Store>(
    () => ({ ...dados, carregado, mes, setMes, salvar, apagar, setLimite, editandoId, setEditandoId }),
    [dados, carregado, mes, salvar, apagar, setLimite, editandoId],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFinance(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useFinance precisa estar dentro de <FinanceProvider>');
  return s;
}

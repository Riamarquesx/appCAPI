import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from "react-native";

export default function App() {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    const fetchProdutos = async () => {
      try {
        const response = await fetch("https://apiestoque.webapptech.site/api/produtos/");
        if (!response.ok) {
          throw new Error(`Erro HTTP: ${response.status}`);
        }
        const data = await response.json();
        console.log("DADOS DA API:", data);

        // Tentar diferentes formatos:
        if (Array.isArray(data)) {
          setProdutos(data);
        } else if (data.data && Array.isArray(data.data)) {
          setProdutos(data.data);
        } else if (data.produtos && Array.isArray(data.produtos)) {
          setProdutos(data.produtos);
        } else {
          // Se não for nenhum dos formatos esperados:
          setErro("Formato de dados inesperado");
        }
      } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        setErro(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProdutos();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text>Carregando produtos...</Text>
      </View>
    );
  }

  if (erro) {
    return (
      <View style={styles.container}>
        <Text style={{ color: "red" }}>Erro: {erro}</Text>
      </View>
    );
  }

  if (produtos.length === 0) {
    return (
      <View style={styles.container}>
        <Text>Nenhum produto encontrado.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lista de Produtos</Text>
      <FlatList
        data={produtos}
        keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
        renderItem={({ item }) => {
          // Adaptar os campos conforme o que veio na API
          const nome = item.nome || item.nome_produto || item.descricao;  
          const desc = item.descricao || item.descricao_produto || "";
          const estoque = item.estoque != null ? item.estoque : item.qtd || "-";
          const preco = item.preco != null ? item.preco : item.valor || "-";

          return (
            <View style={styles.card}>
              <Text style={styles.nome}>{nome}</Text>
              <Text>Descrição: {desc}</Text>
              <Text>Estoque: {estoque}</Text>
              <Text>Preço: {preco}</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f4f4f4",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    elevation: 2,
  },
  nome: {
    fontSize: 18,
    fontWeight: "bold",
  },
});

import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Modal,
  Dimensions,
  ImageBackground,
  TouchableWithoutFeedback,
  BackHandler,
  ActivityIndicator,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage"; // Importante para salvar
import api from "../services/api";
import Salvos from "./Salvos";

const { height, width } = Dimensions.get("window");

const genres = [
  { id: 0, name: "Todos" },
  { id: 28, name: "Ação" },
  { id: 878, name: "Ficção" },
  { id: 18, name: "Drama" },
  { id: 27, name: "Terror" },
  { id: 16, name: "Animação" },
];

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [activeGenre, setActiveGenre] = useState(0);
  const [cast, setCast] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [page1, page2, page3] = await Promise.all([
          api.get("/movie/popular", { params: { page: 1 } }),
          api.get("/movie/popular", { params: { page: 2 } }),
          api.get("/movie/popular", { params: { page: 3 } }),
        ]);

        const allMovies = [
          ...page1.data.results,
          ...page2.data.results,
          ...page3.data.results,
        ];

        setMovies(allMovies);
        setFilteredMovies(allMovies);
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();

    const backAction = () => {
      if (modalVisible === true) {
        setModalVisible(false);
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );

    return () => backHandler.remove();
  }, [modalVisible]);

  const handleGenreSelect = (genreId) => {
    setActiveGenre(genreId);
    if (genreId === 0) {
      setFilteredMovies(movies);
    } else {
      const filtered = movies.filter((movie) =>
        movie.genre_ids.includes(genreId),
      );
      setFilteredMovies(filtered);
    }
  };

  const openDetails = async (movie) => {
    setSelectedMovie(movie);
    try {
      const res = await api.get(`/movie/${movie.id}/credits`);
      setCast(res.data.cast.slice(0, 10));
      setModalVisible(true);
    } catch (err) {
      console.log(err);
    }
  };

  // Função de Favoritos corrigida e fora de openDetails
  async function toggleFavorite(movie) {
    if (!movie) return;
    try {
      const saved = await AsyncStorage.getItem("@favorites");
      let favorites = saved ? JSON.parse(saved) : [];

      const isAlreadyFavorite = favorites.find((f) => f.id === movie.id);

      if (isAlreadyFavorite) {
        favorites = favorites.filter((f) => f.id !== movie.id);
        alert("Removido dos favoritos!");
      } else {
        favorites.push(movie);
        alert("Salvo com sucesso!");
      }

      await AsyncStorage.setItem("@favorites", JSON.stringify(favorites));
    } catch (error) {
      console.error("Erro ao favoritar", error);
    }
  }

  if (loading === true) {
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color="#8000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>CineMax</Text>
          <Text style={styles.welcome}>Descubra filmes incríveis</Text>
        </View>
        <View style={styles.avatar}>
          <Text>👤</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* BANNER */}
        <View style={styles.banner}>
          <Image
            source={{
              uri: `https://image.tmdb.org/t/p/original${movies[0]?.backdrop_path}`,
            }}
            style={styles.bannerImg}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.9)"]}
            style={styles.grad}
          >
            <View style={styles.tag}>
              <Text style={styles.tagText}>⚡ Em Alta</Text>
            </View>
            <Text style={styles.bannerTitle}>{movies[0]?.title}</Text>
            <TouchableOpacity
              style={styles.playBtn}
              onPress={() => openDetails(movies[0])}
            >
              <Text style={styles.playText}>▶ Assistir Agora</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* CATEGORIAS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.catScroll}
        >
          {genres.map((g) => (
            <TouchableOpacity
              key={g.id}
              onPress={() => handleGenreSelect(g.id)}
              style={[styles.catTab, activeGenre === g.id && styles.catActive]}
            >
              <Text
                style={[
                  styles.catLabel,
                  activeGenre === g.id && { color: "#000" },
                ]}
              >
                {g.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Populares</Text>
        <FlatList
          data={filteredMovies}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => String(item.id) + index}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => openDetails(item)}
            >
              <Image
                source={{
                  uri: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
                }}
                style={styles.poster}
              />
              <View style={styles.ratingRow}>
                <Text style={styles.star}>
                  ⭐ {item.vote_average?.toFixed(1)}
                </Text>
                <Text style={styles.yearCard}>
                  {item.release_date?.split("-")[0]}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />

        <Text style={styles.sectionTitle}>Continuar Assistindo</Text>
        {movies.slice(1, 6).map((item, idx) => (
          <View key={item.id + idx} style={styles.continueCard}>
            <Image
              source={{
                uri: `https://image.tmdb.org/t/p/w500${item.backdrop_path}`,
              }}
              style={styles.continueImg}
            />
            <View style={styles.continueInfo}>
              <Text style={styles.continueTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={styles.progressBg}>
                <View
                  style={[
                    styles.progressFill,
                    { width: idx % 2 === 0 ? "65%" : "35%" },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {idx % 2 === 0 ? "65%" : "35%"} concluído
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* MODAL DE DETALHES */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible === true}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.closeBar} />
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 60 }}
                >
                  <ImageBackground
                    source={{
                      uri: `https://image.tmdb.org/t/p/original${selectedMovie?.backdrop_path}`,
                    }}
                    style={styles.modalHero}
                    imageStyle={{ borderRadius: 20 }}
                  >
                    <LinearGradient
                      colors={["transparent", "#111"]}
                      style={{ flex: 1 }}
                    />
                  </ImageBackground>

                  <View style={styles.detailsBody}>
                    <Text style={styles.modalTitle}>
                      {selectedMovie?.title}
                    </Text>
                    <View style={styles.infoRow}>
                      <View style={styles.ratingBadge}>
                        <Text style={styles.ratingText}>
                          ⭐ {selectedMovie?.vote_average?.toFixed(1)}
                        </Text>
                      </View>
                      <Text style={styles.infoText}>
                        {" "}
                        {selectedMovie?.release_date?.split("-")[0]} • 2h 15min
                      </Text>
                    </View>

                    <Text style={styles.overview}>
                      {selectedMovie?.overview}
                    </Text>

                    <View style={styles.mainActionRow}>
                      <TouchableOpacity style={styles.mainPlayBtn}>
                        <Text style={styles.mainPlayText}>▶ Assistir</Text>
                      </TouchableOpacity>

                      {/* BOTÃO SALVAR CORRIGIDO */}
                      <TouchableOpacity
                        style={styles.circleBtn}
                        onPress={() => toggleFavorite(selectedMovie)}
                      >
                        <Text style={styles.whitePlus}>+</Text>
                      </TouchableOpacity>

                      <TouchableOpacity style={styles.circleBtn}>
                        <Text style={{ color: "#fff" }}>🔗</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.sectionTitleModal}>
                      Elenco Principal
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                    >
                      {cast.map((actor) => (
                        <View key={actor.id} style={styles.actorCard}>
                          <Image
                            source={{
                              uri: actor.profile_path
                                ? `https://image.tmdb.org/t/p/w200${actor.profile_path}`
                                : "https://via.placeholder.com/150",
                            }}
                            style={styles.actorImage}
                          />
                          <Text numberOfLines={2} style={styles.actorName}>
                            {actor.name}
                          </Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

// ... seus styles (mantive iguais) ...
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", paddingTop: 50 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  brand: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  welcome: { color: "#666", fontSize: 12 },
  avatar: {
    width: 42,
    height: 42,
    backgroundColor: "#8000ff",
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
  },
  banner: {
    width: width * 0.92,
    height: 230,
    alignSelf: "center",
    borderRadius: 25,
    overflow: "hidden",
  },
  bannerImg: { width: "100%", height: "100%", position: "absolute" },
  grad: { flex: 1, justifyContent: "flex-end", padding: 20 },
  tag: {
    backgroundColor: "red",
    alignSelf: "flex-start",
    padding: 4,
    borderRadius: 5,
    marginBottom: 5,
  },
  tagText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  bannerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
  },
  playBtn: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 30,
    width: 160,
    alignItems: "center",
  },
  playText: { fontWeight: "bold" },
  catScroll: { marginVertical: 20, paddingLeft: 20 },
  catTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: "#111",
    marginRight: 10,
  },
  catActive: { backgroundColor: "#fff" },
  catLabel: { color: "#fff", fontWeight: "bold" },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 20,
    marginTop: 25,
    marginBottom: 15,
  },
  card: { marginLeft: 20, width: 135 },
  poster: { width: 135, height: 190, borderRadius: 20 },
  ratingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  star: { color: "#FFD700", fontSize: 12, fontWeight: "bold" },
  yearCard: { color: "#555", fontSize: 12 },
  continueCard: {
    flexDirection: "row",
    backgroundColor: "#111",
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 20,
    padding: 10,
  },
  continueImg: { width: 110, height: 65, borderRadius: 12 },
  continueInfo: { flex: 1, marginLeft: 15, justifyContent: "center" },
  continueTitle: { color: "#fff", fontWeight: "bold", marginBottom: 8 },
  progressBg: { height: 4, backgroundColor: "#333", borderRadius: 2 },
  progressFill: { height: 4, backgroundColor: "#8000ff", borderRadius: 2 },
  progressText: { color: "#555", fontSize: 10, marginTop: 5 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#111",
    height: height * 0.9,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    paddingHorizontal: 20,
  },
  closeBar: {
    width: 50,
    height: 5,
    backgroundColor: "#333",
    alignSelf: "center",
    borderRadius: 10,
    marginVertical: 15,
  },
  modalHero: { width: "100%", height: 220 },
  detailsBody: { marginTop: 15 },
  modalTitle: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  infoRow: { flexDirection: "row", alignItems: "center", marginVertical: 10 },
  ratingBadge: { backgroundColor: "#222", padding: 6, borderRadius: 8 },
  ratingText: { color: "#FFD700", fontWeight: "bold" },
  infoText: { color: "#666" },
  overview: { color: "#999", lineHeight: 22, marginVertical: 10 },
  mainActionRow: {
    flexDirection: "row",
    marginVertical: 20,
    alignItems: "center",
  },
  mainPlayBtn: {
    flex: 1,
    backgroundColor: "#fff",
    height: 55,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  mainPlayText: { fontWeight: "bold", fontSize: 18 },
  circleBtn: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#1a1a1a",
    marginLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  whitePlus: { color: "#fff", fontSize: 26 },
  sectionTitleModal: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 15,
  },
  actorCard: { marginRight: 20, alignItems: "center", width: 80 },
  actorImage: {
    width: 75,
    height: 75,
    borderRadius: 38,
    marginBottom: 8,
    backgroundColor: "#222",
  },
  actorName: { color: "#fff", fontSize: 11, textAlign: "center", height: 30 },
});

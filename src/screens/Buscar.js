import React, { useState, useEffect } from "react";
import {
  Text,
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  ActivityIndicator,
  Modal,
  ImageBackground,
  TouchableWithoutFeedback,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../services/api";

const { height } = Dimensions.get("window");

const categories = [
  { id: 28, name: "Ação" },
  { id: 878, name: "Ficção" },
  { id: 27, name: "Terror" },
  { id: 35, name: "Comédia" },
];

export default function Buscar() {
  const [searchText, setSearchText] = useState("");
  const [movies, setMovies] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [loading, setLoading] = useState(false);

  // ESTADOS PARA O MODAL
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [cast, setCast] = useState([]);

  useEffect(() => {
    loadRecentSearches();
    loadPopularMovies();
  }, []);

  async function loadPopularMovies() {
    setLoading(true);
    try {
      const res = await api.get("/movie/popular");
      setMovies(res.data.results);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadRecentSearches() {
    const saved = await AsyncStorage.getItem("@recent_searches");
    if (saved) setRecentSearches(JSON.parse(saved));
  }

  async function handleSearch(text) {
    if (text === "") {
      loadPopularMovies();
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(`/search/movie`, {
        params: { query: text },
      });
      setMovies(res.data.results);
      if (res.data.results.length > 0) {
        saveSearch(text);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  async function saveSearch(text) {
    let newSearches = [text, ...recentSearches.filter((s) => s !== text)].slice(
      0,
      5,
    );
    setRecentSearches(newSearches);
    await AsyncStorage.setItem("@recent_searches", JSON.stringify(newSearches));
  }

  async function filterByGenre(genreId) {
    setLoading(true);
    try {
      const res = await api.get("/discover/movie", {
        params: { with_genres: genreId },
      });
      setMovies(res.data.results);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  // FUNÇÕES DO MODAL (IGUAL À HOME)
  const openDetails = async (movie) => {
    setSelectedMovie(movie);
    try {
      const res = await api.get(`/movie/${movie.id}/credits`);
      setCast(res.data.cast.slice(0, 10));
      setModalVisible(true);
    } catch (err) {
      console.log("Erro ao buscar elenco", err);
      setCast([]);
      setModalVisible(true);
    }
  };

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
      console.error(error);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>Buscar</Text>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#555" />
        <TextInput
          style={styles.input}
          placeholder="Buscar filmes..."
          placeholderTextColor="#555"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={() => handleSearch(searchText)}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="trending-up" size={18} color="#8000ff" />
            <Text style={styles.sectionTitle}>Gêneros</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tagScroll}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={styles.tag}
                onPress={() => filterByGenre(cat.id)}
              >
                <Text style={styles.tagText}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {recentSearches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="time-outline" size={18} color="#555" />
              <Text style={styles.sectionTitle}>Buscas Recentes</Text>
            </View>
            {recentSearches.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.recentItem}
                onPress={() => {
                  setSearchText(item);
                  handleSearch(item);
                }}
              >
                <Ionicons name="search" size={18} color="#555" />
                <Text style={styles.recentText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitleGrid}>
          {searchText === "" ? "Filmes Populares" : "Resultados"}
        </Text>

        {loading ? (
          <ActivityIndicator color="#8000ff" style={{ marginTop: 20 }} />
        ) : (
          <View style={styles.popularGrid}>
            {movies.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.movieCard}
                onPress={() => openDetails(item)} // Ação de abrir modal
              >
                <Image
                  source={{
                    uri: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
                  }}
                  style={styles.moviePoster}
                />
                <Text numberOfLines={1} style={styles.movieTitle}>
                  {item.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* MODAL DE DETALHES INTEGRADO */}
      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.closeBar} />
                <ScrollView showsVerticalScrollIndicator={false}>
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
                        {selectedMovie?.release_date?.split("-")[0]}
                      </Text>
                    </View>

                    <Text style={styles.overview}>
                      {selectedMovie?.overview}
                    </Text>

                    <View style={styles.mainActionRow}>
                      <TouchableOpacity style={styles.mainPlayBtn}>
                        <Text style={styles.mainPlayText}>▶ Assistir</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.circleBtn}
                        onPress={() => toggleFavorite(selectedMovie)}
                      >
                        <Text style={styles.whitePlus}>+</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.sectionTitleModal}>Elenco</Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  pageTitle: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: "row",
    backgroundColor: "#111",
    borderRadius: 15,
    alignItems: "center",
    paddingHorizontal: 15,
    height: 55,
    borderWidth: 1,
    borderColor: "#222",
    marginBottom: 25,
  },
  input: { flex: 1, color: "#fff", fontSize: 16, marginLeft: 10 },
  section: { marginBottom: 25 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
  },
  sectionTitleGrid: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  tagScroll: { flexDirection: "row" },
  tag: {
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#333",
  },
  tagText: { color: "#fff", fontWeight: "600" },
  recentItem: {
    flexDirection: "row",
    backgroundColor: "#111",
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 10,
  },
  recentText: { color: "#bbb", flex: 1, marginLeft: 15, fontSize: 16 },
  popularGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  movieCard: { width: "48%", marginBottom: 15 },
  moviePoster: {
    width: "100%",
    height: 220,
    borderRadius: 15,
    backgroundColor: "#111",
  },
  movieTitle: { color: "#fff", marginTop: 8, fontSize: 14, fontWeight: "500" },

  // ESTILOS DO MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#111",
    height: height * 0.85,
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
  modalHero: { width: "100%", height: 200 },
  detailsBody: { marginTop: 15 },
  modalTitle: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  infoRow: { flexDirection: "row", alignItems: "center", marginVertical: 10 },
  ratingBadge: { backgroundColor: "#222", padding: 6, borderRadius: 8 },
  ratingText: { color: "#FFD700", fontWeight: "bold" },
  infoText: { color: "#666" },
  overview: { color: "#999", lineHeight: 22 },
  mainActionRow: {
    flexDirection: "row",
    marginVertical: 20,
    alignItems: "center",
  },
  mainPlayBtn: {
    flex: 1,
    backgroundColor: "#fff",
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  mainPlayText: { fontWeight: "bold", fontSize: 16 },
  circleBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#1a1a1a",
    marginLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  whitePlus: { color: "#fff", fontSize: 24 },
  sectionTitleModal: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 15,
  },
  actorCard: { marginRight: 15, alignItems: "center", width: 70 },
  actorImage: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: "#222",
  },
  actorName: { color: "#fff", fontSize: 10, textAlign: "center", marginTop: 5 },
});

import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  Modal,
  ScrollView,
  ImageBackground,
  TouchableWithoutFeedback,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/api"; 

const { width, height } = Dimensions.get("window");

export default function Salvos() {
  const [favorites, setFavorites] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [cast, setCast] = useState([]);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadFavorites();
    }
  }, [isFocused]);

  async function loadFavorites() {
    try {
      const saved = await AsyncStorage.getItem("@favorites");
      if (saved) {
        setFavorites(JSON.parse(saved));
      } else {
        setFavorites([]);
      }
    } catch (error) {
      console.log("Erro ao carregar favoritos", error);
    }
  }

  const openDetails = async (movie) => {
    setSelectedMovie(movie);
    try {
      const res = await api.get(`/movie/${movie.id}/credits`);
      setCast(res.data.cast.slice(0, 10));
      setModalVisible(true);
    } catch (err) {
      setCast([]);
      setModalVisible(true);
    }
  };

  async function toggleFavorite(movie) {
    if (!movie) return;
    try {
      const saved = await AsyncStorage.getItem("@favorites");
      let favoritesList = saved ? JSON.parse(saved) : [];
      
      // Filtra para remover o filme atual
      const filteredFavorites = favoritesList.filter((f) => f.id !== movie.id);
      
      await AsyncStorage.setItem("@favorites", JSON.stringify(filteredFavorites));
      setFavorites(filteredFavorites); 
      setModalVisible(false); 
      alert("Removido dos favoritos!");
    } catch (error) {
      console.error(error);
    }
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => openDetails(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: `https://image.tmdb.org/t/p/w500${item.poster_path}` }}
        style={styles.poster}
      />
      <Text style={styles.movieTitle} numberOfLines={1}>
        {item.title}
      </Text>
      <View style={styles.infoRow}>
        <Text style={styles.rating}>⭐ {item.vote_average?.toFixed(1)}</Text>
        <Text style={styles.dot}> • </Text>
        <Text style={styles.year}>{item.release_date?.split("-")[0]}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>Meus Favoritos</Text>
      <Text style={styles.subTitle}>{favorites.length} filmes salvos</Text>

      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bookmark-outline" size={50} color="#222" />
          <Text style={styles.emptyText}>Nenhum filme salvo ainda.</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      {/* MODAL DE DETALHES */}
      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.closeBar} />
                <ScrollView showsVerticalScrollIndicator={false}>
                  <ImageBackground
                    source={{ uri: `https://image.tmdb.org/t/p/original${selectedMovie?.backdrop_path}` }}
                    style={styles.modalHero}
                    imageStyle={{ borderRadius: 20 }}
                  >
                    <LinearGradient colors={["transparent", "#111"]} style={{ flex: 1 }} />
                  </ImageBackground>

                  <View style={styles.detailsBody}>
                    <Text style={styles.modalTitle}>{selectedMovie?.title}</Text>
                    <View style={styles.infoRowModal}>
                      <View style={styles.ratingBadge}>
                        <Text style={styles.ratingText}>⭐ {selectedMovie?.vote_average?.toFixed(1)}</Text>
                      </View>
                      <Text style={styles.infoText}> {selectedMovie?.release_date?.split("-")[0]}</Text>
                    </View>

                    <Text style={styles.overview}>{selectedMovie?.overview}</Text>

                    <View style={styles.mainActionRow}>
                      <TouchableOpacity style={styles.mainPlayBtn}>
                        <Text style={styles.mainPlayText}>▶ Assistir</Text>
                      </TouchableOpacity>

                      <TouchableOpacity style={styles.circleBtn} onPress={() => toggleFavorite(selectedMovie)}>
                        <Ionicons name="trash-outline" size={24} color="#FFF" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.sectionTitleModal}>Elenco</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {cast.map((actor) => (
                        <View key={actor.id} style={styles.actorCard}>
                          <Image
                            source={{ uri: actor.profile_path ? `https://image.tmdb.org/t/p/w200${actor.profile_path}` : "https://via.placeholder.com/150" }}
                            style={styles.actorImage}
                          />
                          <Text numberOfLines={2} style={styles.actorName}>{actor.name}</Text>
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
  },
  subTitle: {
    color: "#666",
    fontSize: 14,
    marginBottom: 30,
    marginTop: 5,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 20,
  },
  card: {
    width: (width - 60) / 2,
  },
  poster: {
    width: "100%",
    height: 230,
    borderRadius: 20,
    backgroundColor: "#111",
  },
  movieTitle: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
    marginTop: 10,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  rating: {
    color: "#FFD700",
    fontSize: 13,
    fontWeight: "bold",
  },
  dot: {
    color: "#444",
  },
  year: {
    color: "#666",
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: "#444",
    fontSize: 16,
    marginTop: 10,
  },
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
  modalHero: {
    width: "100%",
    height: 200,
  },
  detailsBody: {
    marginTop: 15,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  infoRowModal: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  ratingBadge: {
    backgroundColor: "#222",
    padding: 6,
    borderRadius: 8,
  },
  ratingText: {
    color: "#FFD700",
    fontWeight: "bold",
  },
  infoText: {
    color: "#666",
    marginLeft: 10,
  },
  overview: {
    color: "#999",
    lineHeight: 22,
  },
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
  mainPlayText: {
    fontWeight: "bold",
    fontSize: 16,
  },
  circleBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#1a1a1a",
    marginLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionTitleModal: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 15,
  },
  actorCard: {
    marginRight: 15,
    alignItems: "center",
    width: 70,
  },
  actorImage: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: "#222",
  },
  actorName: {
    color: "#fff",
    fontSize: 10,
    textAlign: "center",
    marginTop: 5,
  },
});
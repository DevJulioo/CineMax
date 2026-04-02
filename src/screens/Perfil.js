import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

export default function Perfil() {
  const navigation = useNavigation();
  const [email, setEmail] = useState("carregando...");
  const [image, setImage] = useState(null);

  // Carrega os dados assim que a tela é montada
  useEffect(() => {
    loadUserData();
  }, []);

  async function loadUserData() {
    try {
      const savedEmail = await AsyncStorage.getItem("@user_email");
      if (savedEmail) setEmail(savedEmail);

      const savedImage = await AsyncStorage.getItem("@user_image");
      if (savedImage) setImage(savedImage);
    } catch (error) {
      console.log("Erro ao carregar dados do usuário:", error);
    }
  }

  // Função para selecionar imagem da galeria
  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert("Permissão negada", "Precisamos de acesso às suas fotos.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setImage(uri);
      await AsyncStorage.setItem("@user_image", uri);
    }
  }

  // Função de Logout corrigida para sua rota 'Login'
  async function handleLogout() {
    Alert.alert("Sair da Conta", "Tem certeza que deseja sair?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          // Remove o e-mail para que o próximo login não venha preenchido (opcional)
          await AsyncStorage.removeItem("@user_email");

          // IMPORTANTE: Aqui usamos o nome 'Login' que você confirmou
          navigation.replace("Login");
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <Text style={styles.pageTitle}>Perfil</Text>

        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
              <LinearGradient
                colors={["#A855F7", "#EC4899"]}
                style={styles.avatarGradient}
              >
                {image ? (
                  <Image source={{ uri: image }} style={styles.profilePic} />
                ) : (
                  <Ionicons name="person-outline" size={60} color="#fff" />
                )}
              </LinearGradient>
              <View style={styles.cameraBtn}>
                <Ionicons name="camera-outline" size={18} color="#000" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Pega o nome antes do @ do email */}
          <Text style={styles.userName}>{email.split("@")[0]}</Text>
          <Text style={styles.userEmail}>{email}</Text>
          <Text style={styles.memberSince}>Membro desde 2026</Text>
        </View>

        {/* Estatísticas (Cards) */}
        <View style={styles.statsContainer}>
          <View style={styles.statsCard}>
            <MaterialCommunityIcons
              name="movie-roll"
              size={24}
              color="#8000ff"
            />
            <Text style={styles.statsNumber}>127</Text>
            <Text style={styles.statsLabel}>Filmes</Text>
          </View>

          <View style={styles.statsCard}>
            <Ionicons name="star-outline" size={24} color="#8000ff" />
            <Text style={styles.statsNumber}>89</Text>
            <Text style={styles.statsLabel}>Avaliações</Text>
          </View>

          <View style={styles.statsCard}>
            <Ionicons name="time-outline" size={24} color="#8000ff" />
            <Text style={styles.statsNumber}>312h</Text>
            <Text style={styles.statsLabel}>Assistido</Text>
          </View>
        </View>

        {/* Menu de Configurações */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Conta</Text>
          <View style={styles.menuContainer}>
            <MenuOption icon="settings-outline" title="Configurações" />
            <MenuOption
              icon="notifications-outline"
              title="Notificações"
              badge={3}
            />

            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                <Text style={[styles.menuItemTitle, { color: "#EF4444" }]}>
                  Sair
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#333" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Componente para as linhas do menu
function MenuOption({ icon, title, badge }) {
  return (
    <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
      <View style={styles.menuItemLeft}>
        <Ionicons name={icon} size={22} color="#ccc" />
        <Text style={styles.menuItemTitle}>{title}</Text>
      </View>
      <View style={styles.menuItemRight}>
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={18} color="#333" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", paddingHorizontal: 20 },
  pageTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 40,
    marginBottom: 20,
  },
  profileHeader: { alignItems: "center", marginBottom: 30 },
  avatarContainer: { marginBottom: 15 },
  avatarGradient: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  profilePic: { width: "100%", height: "100%" },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#fff",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#000",
  },
  userName: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  userEmail: { color: "#666", fontSize: 14, marginTop: 4 },
  memberSince: { color: "#444", fontSize: 12, marginTop: 8 },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  statsCard: {
    backgroundColor: "#111",
    width: "31%",
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: "center",
  },
  statsNumber: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 4,
  },
  statsLabel: { color: "#666", fontSize: 10, textAlign: "center" },
  sectionContainer: { marginBottom: 25 },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  menuContainer: {
    backgroundColor: "#111",
    borderRadius: 20,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1a1a",
  },
  menuItemLeft: { flexDirection: "row", alignItems: "center" },
  menuItemTitle: { color: "#fff", fontSize: 16, marginLeft: 15 },
  menuItemRight: { flexDirection: "row", alignItems: "center" },
  badge: {
    backgroundColor: "#EF4444",
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
});

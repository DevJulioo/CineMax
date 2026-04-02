import React, { useState } from "react"; //Antes de qualquer projeto importe o serviço do REACT.
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native"; //Aqui você importa os serviços do react-native para poder utilizar seus conteúdos.
// 1. Importe o AsyncStorage
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Login({ navigation }) {
  //Inicio de uma declaração de função.
  const [email, setEmail] = useState(""); //Os dados no qual vão ser passados na tela.
  const [senha, setSenha] = useState(""); //Os dados no qual vão ser passados na tela.

  // 2. Transforme a função em 'async' para poder salvar os dados
  async function entrar() { //Quando você clicar nesto botão de entrar, sem email ou senha, ele irá disparar esta função.
    if (email === "" || senha === "") { //Se o email e senha não tiver nenhum carácter
      Alert.alert("Erro", "Por favor, preencha todos os campos."); //Faça um alert de erro com uma mensagem.
      return; //O return serve para renderizar e deixar funcional a função.
    }

    try {
      // 3. SALVA O EMAIL: Isso é o que faltava para o Perfil funcionar!
      await AsyncStorage.setItem("@user_email", email);

      // 4. Navega para as abas do App
      navigation.replace("HomeTabs");
    } catch (error) {
      console.log("Erro ao salvar dados de login:", error);
      Alert.alert("Erro", "Não foi possível realizar o login.");
    }
  }

  return (
    <View style={styles.container}>
      {/* LOGO */}
      <View style={styles.logoContainer}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>🎬</Text>
        </View>
        <Text style={styles.logo}>CineMax</Text>
      </View>

      {/* INPUTS */}
      <TextInput
        placeholder="Email"
        placeholderTextColor="#666"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Senha"
        placeholderTextColor="#666"
        style={styles.input}
        value={senha}
        onChangeText={setSenha}
        secureTextEntry={true}
      />

      {/* BOTÃO LOGIN */}
      <TouchableOpacity style={styles.btn} onPress={entrar}>
        <Text style={styles.btnText}>Entrar</Text>
      </TouchableOpacity>

      {/* DIVIDER */}
      <View style={styles.dividerContainer}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>ou</Text>
        <View style={styles.line} />
      </View>

      {/* GOOGLE */}
      <TouchableOpacity style={styles.socialButton}>
        <Text style={styles.socialText}>Continuar com Google</Text>
      </TouchableOpacity>

      {/* APPLE */}
      <TouchableOpacity style={styles.socialButton}>
        <Text style={styles.socialText}>Continuar com Apple</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    padding: 30,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  iconBox: {
    width: 70,
    height: 70,
    backgroundColor: "#C026D3",
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  icon: {
    fontSize: 34,
  },
  logo: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
  },
  input: {
    backgroundColor: "#111",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    color: "#fff",
  },
  btn: {
    backgroundColor: "#8000ff",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 25,
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#333",
  },
  dividerText: {
    color: "#777",
    marginHorizontal: 10,
  },
  socialButton: {
    backgroundColor: "#111",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#222",
  },
  socialText: {
    color: "#fff",
    fontSize: 15,
  },
});

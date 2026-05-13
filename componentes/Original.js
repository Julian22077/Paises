import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';

import { auth, db } from '../firebase/firebaseConfig';

import {
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
} from 'firebase/firestore';

export default function Original() {

  const [countries, setCountries] =
    useState([]);

  const [player, setPlayer] =
    useState(null);

  const [enemy, setEnemy] =
    useState(null);

  const [fase, setFase] =
    useState('OCTAVOS');

  const [scorePlayer, setScorePlayer] =
    useState(0);

  const [scoreEnemy, setScoreEnemy] =
    useState(0);

  const [message, setMessage] =
    useState('');

  const [usedStats, setUsedStats] =
    useState([]);

  const [historial, setHistorial] =
    useState([]);

  const [ganados, setGanados] =
    useState(0);

  const [perdidos, setPerdidos] =
    useState(0);

  const uid = auth.currentUser?.uid;

  const fases = [
    'OCTAVOS',
    'CUARTOS',
    'SEMIFINAL',
    'FINAL',
  ];

  useEffect(() => {

    obtenerPaises();

    cargarEstadisticas();

  }, []);

  // =========================
  // CARGAR ESTADÍSTICAS
  // =========================

  const cargarEstadisticas =
    async () => {

      try {

        if (!uid) return;

        const docRef = doc(
          db,
          'usuarios',
          uid
        );

        const docSnap =
          await getDoc(docRef);

        if (docSnap.exists()) {

          const data =
            docSnap.data();

          setGanados(
            data.ganados || 0
          );

          setPerdidos(
            data.perdidos || 0
          );
        }

      } catch (error) {

        console.log(error);

      }
    };

  // =========================
  // GUARDAR VICTORIA
  // =========================

  const guardarVictoria =
    async () => {

      try {

        const nuevosGanados =
          ganados + 1;

        setGanados(
          nuevosGanados
        );

        await setDoc(
          doc(
            db,
            'usuarios',
            uid
          ),
          {
            ganados:
              nuevosGanados,
          },
          { merge: true }
        );

      } catch (error) {

        console.log(error);

      }
    };

  // =========================
  // GUARDAR DERROTA
  // =========================

  const guardarDerrota =
    async () => {

      try {

        const nuevosPerdidos =
          perdidos + 1;

        setPerdidos(
          nuevosPerdidos
        );

        await setDoc(
          doc(
            db,
            'usuarios',
            uid
          ),
          {
            perdidos:
              nuevosPerdidos,
          },
          { merge: true }
        );

      } catch (error) {

        console.log(error);

      }
    };

  // =========================
  // OBTENER PAÍSES
  // =========================

  const obtenerPaises =
    async () => {

      try {

        const res = await fetch(
          'https://restcountries.com/v3.1/region/america'
        );

        const json =
          await res.json();

        setCountries(json);

      } catch (error) {

        console.log(error);

      }
    };

  // =========================
  // GUARDAR PAÍS ELEGIDO
  // =========================

  const iniciarJuego =
    async (pais) => {

      try {

        if (!uid) {

          Alert.alert(
            'Error',
            'Usuario no autenticado'
          );

          return;
        }

        // GUARDA CADA PAÍS SELECCIONADO
        await addDoc(
          collection(
            db,
            'paisesElegidos'
          ),
          {

            uidUsuario: uid,

            nombrePais:
              pais.name.common,

            bandera:
              pais.flags.png,

            poblacion:
              pais.population,

            area:
              pais.area,

            idiomas:
              Object.keys(
                pais.languages || {}
              ).length,

            fronteras:
              pais.borders
                ?.length || 0,

            region:
              pais.region,

            subregion:
              pais.subregion || '',

            capital:
              pais.capital?.[0] || '',

            fechaSeleccion:
              new Date().toISOString(),
          }
        );

        setPlayer(pais);

        generarRival(pais);

      } catch (error) {

        console.log(error);

        Alert.alert(
          'Error',
          'No se pudo guardar el país'
        );
      }
    };

  // =========================
  // GENERAR RIVAL
  // =========================

  const generarRival =
    (paisJugador) => {

      const rivales =
        countries.filter(
          (p) =>
            p.name.common !==
            paisJugador.name.common
        );

      if (rivales.length === 0) {

        Alert.alert(
          'Error',
          'No hay rivales'
        );

        return;
      }

      const random =
        rivales[
          Math.floor(
            Math.random() *
              rivales.length
          )
        ];

      setEnemy(random);

      setScorePlayer(0);

      setScoreEnemy(0);

      setUsedStats([]);

      setHistorial([]);

      setMessage(
        '⚽ ELIGE UNA CATEGORÍA'
      );
    };

  // =========================
  // OBTENER VALOR
  // =========================

  const obtenerValor =
    (pais, categoria) => {

      switch (categoria) {

        case 'population':
          return pais.population;

        case 'area':
          return pais.area;

        case 'languages':
          return Object.keys(
            pais.languages || {}
          ).length;

        case 'borders':
          return (
            pais.borders?.length || 0
          );

        default:
          return 0;
      }
    };

  // =========================
  // NOMBRE CATEGORÍA
  // =========================

  const nombreCategoria =
    (categoria) => {

      switch (categoria) {

        case 'population':
          return '👥 Población';

        case 'area':
          return '🌍 Área';

        case 'languages':
          return '🗣️ Idiomas';

        case 'borders':
          return '🛂 Fronteras';

        default:
          return categoria;
      }
    };

  // =========================
  // JUGAR RONDA
  // =========================

  const jugarRonda =
    (categoria) => {

      if (!player || !enemy) {
        return;
      }

      if (
        usedStats.includes(
          categoria
        )
      ) {

        Alert.alert(
          'Ya usada',
          'Esa categoría ya fue utilizada'
        );

        return;
      }

      const valorJugador =
        obtenerValor(
          player,
          categoria
        );

      const valorEnemigo =
        obtenerValor(
          enemy,
          categoria
        );

      let nuevoMensaje = '';

      let jugadorGoles =
        scorePlayer;

      let enemigoGoles =
        scoreEnemy;

      if (
        valorJugador >
        valorEnemigo
      ) {

        jugadorGoles++;

        nuevoMensaje =
          `⚽ GOOOL DE ${player.name.common}`;

      } else if (
        valorEnemigo >
        valorJugador
      ) {

        enemigoGoles++;

        nuevoMensaje =
          `⚽ GOL DE ${enemy.name.common}`;

      } else {

        nuevoMensaje =
          '🤝 EMPATE';
      }

      setScorePlayer(
        jugadorGoles
      );

      setScoreEnemy(
        enemigoGoles
      );

      setMessage(
        `${nuevoMensaje}

${nombreCategoria(categoria)}

${player.name.common}: ${valorJugador}

${enemy.name.common}: ${valorEnemigo}`
      );

      const nuevasUsadas = [
        ...usedStats,
        categoria,
      ];

      setUsedStats(
        nuevasUsadas
      );

      setHistorial([
        ...historial,
        `${nombreCategoria(categoria)}
${player.name.common}: ${valorJugador}
${enemy.name.common}: ${valorEnemigo}`,
      ]);

      const restantes =
        4 - nuevasUsadas.length;

      const diferencia =
        Math.abs(
          jugadorGoles -
            enemigoGoles
        );

      if (
        diferencia >
        restantes
      ) {

        setTimeout(() => {

          finalizarPartido(
            jugadorGoles,
            enemigoGoles
          );

        }, 1000);

        return;
      }

      if (
        nuevasUsadas.length >= 4
      ) {

        setTimeout(() => {

          finalizarPartido(
            jugadorGoles,
            enemigoGoles
          );

        }, 1000);
      }
    };

  // =========================
  // REINICIAR
  // =========================

  const reiniciarJuego =
    () => {

      setPlayer(null);

      setEnemy(null);

      setScorePlayer(0);

      setScoreEnemy(0);

      setHistorial([]);

      setUsedStats([]);

      setMessage('');

      setFase('OCTAVOS');
    };

  // =========================
  // FINALIZAR PARTIDO
  // =========================

  const finalizarPartido =
    async (
      golesJugador,
      golesEnemigo
    ) => {

      if (
        golesJugador >
        golesEnemigo
      ) {

        await guardarVictoria();

        Alert.alert(
          '🏆 CLASIFICASTE',
          `${player.name.common} ganó ${golesJugador}-${golesEnemigo}`,
          [
            {
              text:
                'Siguiente fase',
              onPress: () =>
                avanzarFase(),
            },
          ]
        );

      } else if (
        golesEnemigo >
        golesJugador
      ) {

        await guardarDerrota();

        Alert.alert(
          '❌ ELIMINADO',
          `${enemy.name.common} ganó ${golesEnemigo}-${golesJugador}`,
          [
            {
              text:
                'Volver a jugar',
              onPress: () =>
                reiniciarJuego(),
            },
          ]
        );

      } else {

        penales();
      }
    };

  // =========================
  // PENALES
  // =========================

  const penales =
    async () => {

      const randomPlayer =
        Math.random();

      const randomEnemy =
        Math.random();

      if (
        randomPlayer >
        randomEnemy
      ) {

        await guardarVictoria();

        Alert.alert(
          '⚽ GANASTE EN PENALES',
          `${player.name.common} clasifica`,
          [
            {
              text:
                'Continuar',
              onPress: () =>
                avanzarFase(),
            },
          ]
        );

      } else {

        await guardarDerrota();

        Alert.alert(
          '❌ PERDISTE EN PENALES',
          `${enemy.name.common} clasifica`,
          [
            {
              text:
                'Jugar otra vez',
              onPress: () =>
                reiniciarJuego(),
            },
          ]
        );
      }
    };

  // =========================
  // AVANZAR FASE
  // =========================

  const avanzarFase =
    () => {

      const index =
        fases.indexOf(fase);

      if (fase === 'FINAL') {

        Alert.alert(
          '🏆 CAMPEÓN DEL MUNDO',
          `${player.name.common} ganó el mundial`,
          [
            {
              text:
                'Jugar de nuevo',
              onPress: () =>
                reiniciarJuego(),
            },
          ]
        );

        return;
      }

      const nuevaFase =
        fases[index + 1];

      setFase(nuevaFase);

      generarRival(player);
    };

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.title}>
        🌎 COUNTRY WORLD CUP
      </Text>

      <Text style={styles.stats}>
        🏆 Ganados: {ganados}
      </Text>

      <Text style={styles.stats}>
        ❌ Perdidos: {perdidos}
      </Text>

      {!player && (
        <>
          <Text style={styles.subtitle}>
            Escoge tu selección
          </Text>

          <View style={styles.grid}>

            {countries.map(
              (pais, index) => (

                <TouchableOpacity
                  key={index}
                  style={styles.card}
                  onPress={() =>
                    iniciarJuego(pais)
                  }
                >

                  <Image
                    source={{
                      uri:
                        pais.flags.png,
                    }}
                    style={styles.flag}
                  />

                  <Text style={styles.country}>
                    {pais.name.common}
                  </Text>

                </TouchableOpacity>
              )
            )}

          </View>
        </>
      )}

      {player && enemy && (

        <View style={styles.gameContainer}>

          <Text style={styles.phase}>
            🏆 {fase}
          </Text>

          <View style={styles.scoreBoard}>

            <View style={styles.team}>

              <Image
                source={{
                  uri:
                    player.flags.png,
                }}
                style={styles.bigFlag}
              />

              <Text style={styles.teamName}>
                {player.name.common}
              </Text>

            </View>

            <Text style={styles.score}>
              {scorePlayer} - {scoreEnemy}
            </Text>

            <View style={styles.team}>

              <Image
                source={{
                  uri:
                    enemy.flags.png,
                }}
                style={styles.bigFlag}
              />

              <Text style={styles.teamName}>
                {enemy.name.common}
              </Text>

            </View>

          </View>

          <View style={styles.messageBox}>

            <Text style={styles.message}>
              {message}
            </Text>

          </View>

          <Text style={styles.choose}>
            ⚔️ Escoge tu ataque
          </Text>

          <View style={styles.buttons}>

            <TouchableOpacity
              style={styles.button}
              onPress={() =>
                jugarRonda(
                  'population'
                )
              }
            >
              <Text style={styles.buttonText}>
                👥 Población
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.button}
              onPress={() =>
                jugarRonda(
                  'area'
                )
              }
            >
              <Text style={styles.buttonText}>
                🌍 Área
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.button}
              onPress={() =>
                jugarRonda(
                  'languages'
                )
              }
            >
              <Text style={styles.buttonText}>
                🗣️ Idiomas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.button}
              onPress={() =>
                jugarRonda(
                  'borders'
                )
              }
            >
              <Text style={styles.buttonText}>
                🛂 Fronteras
              </Text>
            </TouchableOpacity>

          </View>

          <View style={styles.history}>

            <Text style={styles.historyTitle}>
              📜 Historial
            </Text>

            {historial.map(
              (item, index) => (
                <Text
                  key={index}
                  style={styles.historyText}
                >
                  {item}
                </Text>
              )
            )}

          </View>

        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    backgroundColor:
      '#0b1020',
    flex: 1,
  },

  title: {
    color: 'white',
    fontSize: 30,
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 50,
  },

  stats: {
    color: 'gold',
    textAlign: 'center',
    fontSize: 18,
    marginTop: 10,
    fontWeight: 'bold',
  },

  subtitle: {
    color: 'white',
    textAlign: 'center',
    marginVertical: 20,
    fontSize: 18,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent:
      'space-between',
    padding: 10,
  },

  card: {
    width: '48%',
    backgroundColor:
      '#1a2238',
    borderRadius: 15,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
  },

  flag: {
    width: 100,
    height: 60,
    resizeMode: 'contain',
  },

  country: {
    color: 'white',
    marginTop: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  gameContainer: {
    padding: 20,
  },

  phase: {
    color: 'gold',
    fontSize: 28,
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 20,
  },

  scoreBoard: {
    flexDirection: 'row',
    justifyContent:
      'space-between',
    alignItems: 'center',
  },

  team: {
    width: '35%',
    alignItems: 'center',
  },

  bigFlag: {
    width: 120,
    height: 80,
    resizeMode: 'contain',
  },

  teamName: {
    color: 'white',
    marginTop: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  score: {
    color: 'white',
    fontSize: 42,
    fontWeight: 'bold',
  },

  messageBox: {
    backgroundColor:
      '#1a2238',
    padding: 15,
    borderRadius: 15,
    marginTop: 25,
  },

  message: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
  },

  choose: {
    color: 'white',
    fontSize: 20,
    textAlign: 'center',
    marginTop: 25,
    marginBottom: 15,
    fontWeight: 'bold',
  },

  buttons: {
    gap: 10,
  },

  button: {
    backgroundColor:
      '#2563eb',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },

  history: {
    marginTop: 30,
    backgroundColor:
      '#1a2238',
    borderRadius: 15,
    padding: 15,
    marginBottom: 40,
  },

  historyTitle: {
    color: 'gold',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  historyText: {
    color: 'white',
    marginBottom: 10,
  },

});
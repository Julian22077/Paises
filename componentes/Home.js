import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
} from 'react-native';

export default function Home() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const res = await fetch(
          'https://restcountries.com/v3.1/region/america'
        );

        const json = await res.json();
        setData(json);
      } catch (error) {
        console.log(error);
      }
    };

    obtenerDatos();
  }, []);

  return (
    <ScrollView>
      <View style={styles.lista}>
        {data.map((pais, index) => {
          return (
            <View key={index} style={styles.item}>
              <Image
                source={{
                  uri: pais.flags.png,
                }}
                style={styles.imagen}
              />

              <Text style={styles.nombre}>
                {pais.name.common}
              </Text>

              <Text>
                Capital: {pais.capital ? pais.capital[0] : 'Sin capital'}
              </Text>

              <Text>
                Población: {pais.population.toLocaleString()}
              </Text>

              <Text>
                Región: {pais.region}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lista: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    justifyContent: 'space-between',
    padding: 10,
  },

  item: {
    backgroundColor: 'aliceblue',
    width: '48%',
    padding: 10,
    alignItems: 'center',
    marginBottom: 10,
    borderRadius: 10,
  },

  imagen: {
    width: 100,
    height: 70,
    resizeMode: 'contain',
    marginBottom: 10,
  },

  nombre: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
    textAlign: 'center',
  },
});
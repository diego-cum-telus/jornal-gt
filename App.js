import { visibleJobs } from './logic';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather, Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import seed from './seed.json';

const key = 'jornal-gt:local:1';
const blue = '#194cc5',
  ink = '#112648',
  steel = '#50617f',
  line = '#dde4ee';
const tabs = ['Turnos', 'Guardados', 'Borradores'];
const areas = ['Todas', ...new Set(seed.map((j) => j.zone))];
const initial = { saved: [], drafts: {} };

function Skyline() {
  return (
    <Svg
      width={148}
      height={100}
      viewBox="0 0 148 100"
      style={{ position: 'absolute', right: 0, bottom: 0 }}
    >
      <Circle cx="93" cy="41" r="26" fill="#ffce60" />
      <Path fill="#82c6ef" d="M0 98L60 29L78 49L82 48L118 83L148 52V100H0Z" />
      <Path fill="#5487dd" d="M8 100L53 74L60 76L109 32L148 65V100Z" />
      {[
        [12, 82, 20],
        [34, 58, 16],
        [50, 71, 23],
        [75, 47, 21],
        [97, 79, 15],
        [115, 33, 21],
        [135, 55, 18],
      ].map(([x, y, w]) => (
        <React.Fragment key={x}>
          <Rect x={x} y={y} width={w} height={100 - y} fill="#0d358c" />
          <Rect x={x} y={y} width={w * 0.32} height={100 - y} fill="#4571c9" />
          {Array.from({ length: Math.floor((100 - y) / 9) }, (_, i) => (
            <Rect
              key={i}
              x={x + w * 0.51}
              y={y + 5 + i * 9}
              width={w * 0.32}
              height={3}
              fill={i % 3 === 0 ? '#ffe8aa' : '#9fc8ff'}
            />
          ))}
        </React.Fragment>
      ))}
      <Path
        d="M28 29q5 -1 7 2q2 -5 7 -5M45 14q4 -1 6 2q1 -4 6 -4"
        stroke="#d8ecff"
        strokeWidth="2"
        fill="none"
      />
    </Svg>
  );
}

function Work() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState(0);
  const [area, setArea] = useState(areas[0]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [remove, setRemove] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw) => setData(raw ? JSON.parse(raw) : initial))
      .catch(() => {
        setError(true);
        setData(initial);
      });
  }, []);
  if (!data) return null;
  const { saved, drafts } = data;
  const job = seed[selected];
  const visible = visibleJobs(seed, tab, area, saved, drafts);
  function save(next) {
    setData(next);
    AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => setError(true));
  }
  function navigate(idx) {
    setSelected(null);
    setTab(idx);
    setNotice('');
    setRemove(false);
  }
  function open(i) {
    const item = seed[i];
    setSelected(i);
    setMessage(
      drafts[i] ||
        'Hola, me interesa el puesto de ' +
          item.name +
          ' en ' +
          item.zone +
          '. Tengo disponibilidad para el horario de ' +
          item.detail +
          '. ¿Podrían indicarme los requisitos? Gracias.',
    );
    setRemove(false);
  }
  function updateDraft(deleting) {
    const next = { ...drafts };
    if (deleting) delete next[selected];
    else next[selected] = message.trim();
    save({ ...data, drafts: next });
    navigate(tab);
    setNotice(deleting ? 'Borrador eliminado' : 'Borrador guardado en este dispositivo');
  }
  function bookmark(i) {
    const active = saved.includes(i);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={(active ? 'Quitar turno ' : 'Guardar turno ') + (i + 1)}
        accessibilityHint={seed[i].name}
        style={s.book}
        onPress={() => save({ ...data, saved: active ? saved.filter((j) => j !== i) : [...saved, i] })}
      >
        <Ionicons
          name={active ? 'bookmark' : 'bookmark-outline'}
          size={23}
          color={active ? blue : steel}
        />
      </Pressable>
    );
  }
  function listing(i) {
    const item = seed[i];
    return (
      <View style={s.job} key={i}>
        <Pressable
          style={{ flex: 1 }}
          accessibilityRole="button"
          accessibilityLabel={'Ver turno ' + (i + 1)}
          accessibilityHint={
            item.name + ', ' + item.zone + ', ' + item.detail + ', ' + item.price + ' quetzales por hora'
          }
          onPress={() => open(i)}
        >
          <Text style={s.position}>{item.name}</Text>
          <View style={s.align}>
            <Feather name="map-pin" size={15} color={steel} />
            <Text style={s.muted}>{item.zone}</Text>
            <Feather name="clock" size={15} color={steel} />
            <Text style={s.muted}>{item.detail}</Text>
          </View>
          <View style={s.align}>
            <Text style={s.rate}>Q{item.price} / hora</Text>
            {!!drafts[i] && <Text style={s.tag}>Borrador</Text>}
          </View>
          {tab === 2 && (
            <Text style={[s.muted, { marginTop: 10 }]} numberOfLines={2}>
              {drafts[i]}
            </Text>
          )}
        </Pressable>
        {bookmark(i)}
      </View>
    );
  }
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.wrap}>
      <StatusBar barStyle="light-content" />
      {error && <Text style={s.warning}>No se pudo acceder al almacenamiento local.</Text>}
      {job ? (
        <ScrollView key="apply" contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          <View style={s.row}>
            <Pressable accessibilityRole="button" style={s.back} onPress={() => navigate(tab)}>
              <Feather name="arrow-left" size={19} color={blue} />
              <Text style={s.tag}>Volver</Text>
            </Pressable>
            {bookmark(selected)}
          </View>
          <Text style={s.head}>{job.name}</Text>
          <Text style={s.muted}>
            {job.zone} · {job.detail}
          </Text>
          <View style={s.align}>
            <Text style={s.rate}>Q{job.price} / hora</Text>
          </View>
          <Text style={s.sub}>Tu postulación</Text>
          <TextInput
            accessibilityLabel="Mensaje de postulación"
            style={s.input}
            multiline
            textAlignVertical="top"
            value={message}
            onChangeText={setMessage}
            maxLength={600}
          />
          <Text style={s.muted}>Solo se guarda aquí. Nadie recibirá este mensaje.</Text>
          <Pressable
            accessibilityRole="button"
            disabled={!message.trim()}
            style={[s.cta, !message.trim() && { opacity: 0.4 }]}
            onPress={() => updateDraft(false)}
          >
            <Text style={s.white}>Guardar borrador</Text>
          </Pressable>
          {!!drafts[selected] && (
            <Pressable
              accessibilityRole="button"
              onPress={() => (remove ? updateDraft(true) : setRemove(true))}
            >
              <Text style={s.warning}>{remove ? 'Confirmar eliminación' : 'Eliminar borrador'}</Text>
            </Pressable>
          )}
        </ScrollView>
      ) : (
        <>
          <View style={s.hero}>
            <Skyline />
            <Text style={s.logo}>Jornal</Text>
            <Text style={s.city}>Ciudad de Guatemala</Text>
            <Text style={s.demo}>Ofertas de prueba</Text>
          </View>
          <ScrollView key={tab} contentContainerStyle={s.body}>
            <Text style={s.head}>{['Turnos por zona', 'Mis guardados', 'Mis borradores'][tab]}</Text>
            {tab === 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.filters}
              >
                {areas.map((z) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: area === z }}
                    key={z}
                    style={[s.chip, area === z && { backgroundColor: ink }]}
                    onPress={() => {
                      setArea(z);
                      setNotice('');
                    }}
                  >
                    <Text style={[s.chipText, area === z && { color: 'white' }]}>{z}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {!!notice && <Text style={s.success}>{notice}</Text>}
            {visible.map(listing)}
            {!visible.length && (
              <View style={s.empty}>
                <Feather name={tab === 1 ? 'bookmark' : 'edit-3'} size={34} color={blue} />
                <Text style={s.muted}>
                  {tab === 1
                    ? 'Usa el marcador de un turno para guardarlo aquí.'
                    : 'Elige un turno y guarda un mensaje de postulación.'}
                </Text>
                <Pressable accessibilityRole="button" onPress={() => navigate(0)}>
                  <Text style={s.tag}>Explorar turnos</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
          <View style={s.nav}>
            {tabs.map((label, i) => (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: i === tab }}
                accessibilityLabel={label}
                key={label}
                onPress={() => navigate(i)}
                style={s.tab}
              >
                <Feather
                  name={['briefcase', 'bookmark', 'edit-3'][i]}
                  size={21}
                  color={i === tab ? blue : steel}
                />
                <Text style={[s.navtext, i === tab && { color: blue }]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: blue }} edges={['top', 'left', 'right']}>
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }} edges={['bottom']}>
          <Work />
        </SafeAreaView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, width: '100%', maxWidth: 580, alignSelf: 'center' },
  hero: { backgroundColor: blue, padding: 21 },
  logo: { fontSize: 39, fontWeight: '900', letterSpacing: -1.8, color: 'white' },
  city: { fontSize: 15, color: 'white', marginTop: 9, fontWeight: '600' },
  demo: { fontSize: 13, color: '#d7e5ff', marginTop: 3 },
  body: { paddingHorizontal: 20, paddingBottom: 30 },
  head: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.75,
    color: ink,
    marginTop: 22,
    marginBottom: 12,
  },
  filters: { gap: 8, paddingBottom: 15 },
  chip: {
    borderRadius: 24,
    backgroundColor: '#edf1f7',
    paddingHorizontal: 17,
    justifyContent: 'center',
    minHeight: 43,
  },
  chipText: { fontSize: 15, fontWeight: '600', color: steel },
  job: { flexDirection: 'row', borderTopWidth: 1, borderColor: line, paddingVertical: 17 },
  book: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -7,
    marginTop: -8,
  },
  position: { fontSize: 19, fontWeight: '700', letterSpacing: -0.35, color: ink },
  align: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  muted: { fontSize: 15, lineHeight: 21, color: steel },
  rate: {
    fontSize: 15,
    color: '#115140',
    backgroundColor: '#d7f7e3',
    fontWeight: '700',
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 9,
  },
  tag: { fontSize: 15, fontWeight: '700', color: blue },
  nav: { borderTopWidth: 1, borderColor: line, flexDirection: 'row' },
  tab: { paddingVertical: 13, gap: 6, flex: 1, alignItems: 'center' },
  navtext: { fontSize: 13, fontWeight: '600', color: steel },
  empty: { alignItems: 'center', padding: 21, gap: 18 },
  success: { paddingVertical: 14, color: '#115140', fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  sub: { fontSize: 19, fontWeight: '700', color: ink, marginTop: 30 },
  input: {
    backgroundColor: '#f1f5fb',
    borderRadius: 12,
    padding: 15,
    minHeight: 154,
    marginVertical: 12,
    fontSize: 17,
    color: ink,
    lineHeight: 24,
  },
  cta: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
    backgroundColor: blue,
    borderRadius: 12,
    marginTop: 23,
  },
  white: { color: 'white', fontSize: 17, fontWeight: '700' },
  warning: { color: '#ad301e', padding: 15, textAlign: 'center', fontSize: 15 },
});

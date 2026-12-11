import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

type User = { id: string; email: string; name: string; role: string; points: number };
type Sale = {
  externalId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  closedAt: string;
  label: string | null;
  attached: boolean;
};

export default function App() {
  const [email, setEmail] = useState("guest@adakeea.local");
  const [pin, setPin] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [cookie, setCookie] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [qrToken, setQrToken] = useState("");
  const [sales, setSales] = useState<Sale[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [guestToken, setGuestToken] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const headers = useMemo(() => {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (cookie) h.Cookie = cookie;
    return h;
  }, [cookie]);

  async function api(path: string, init?: RequestInit) {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { ...headers, ...(init?.headers as object) },
    });
    const setCookieHeader = res.headers.get("set-cookie");
    if (setCookieHeader) {
      const match = setCookieHeader.match(/adakeea_session=[^;]+/);
      if (match) setCookie(match[0]);
    }
    return res;
  }

  async function login() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, pin: pin || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      const setCookieHeader = res.headers.get("set-cookie");
      if (setCookieHeader) {
        const match = setCookieHeader.match(/adakeea_session=[^;]+/);
        if (match) setCookie(match[0]);
      }
      setUser(data.user);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  const loadGuestQr = useCallback(async () => {
    if (!user || user.role !== "GUEST") return;
    const res = await api("/api/loyalty/qr");
    const data = await res.json();
    if (res.ok) {
      setQrUrl(data.dataUrl);
      setQrToken(data.token);
      setUser((u) => (u ? { ...u, points: data.points } : u));
    }
  }, [user, cookie]);

  const loadSales = useCallback(async () => {
    if (!user || (user.role !== "STAFF" && user.role !== "ADMIN")) return;
    const res = await api("/api/pos/sales");
    const data = await res.json();
    if (res.ok) setSales(data.sales ?? []);
  }, [user, cookie]);

  useEffect(() => {
    if (user?.role === "GUEST") loadGuestQr();
    if (user?.role === "STAFF" || user?.role === "ADMIN") loadSales();
  }, [user?.role, loadGuestQr, loadSales]);

  async function attach() {
    setMessage("");
    const res = await api("/api/loyalty/attach", {
      method: "POST",
      body: JSON.stringify({ posExternalId: selected, qrToken: guestToken }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Attach failed");
      return;
    }
    setMessage(`+${data.pointsAwarded} pct → ${data.guest.name}`);
    setGuestToken("");
    setSelected(null);
    loadSales();
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <View style={styles.pad}>
          <Text style={styles.brand}>Club Adakeea</Text>
          <Text style={styles.sub}>API: {API_URL}</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" />
          <TextInput
            style={styles.input}
            value={pin}
            onChangeText={setPin}
            placeholder="PIN staff/admin"
            secureTextEntry
          />
          <Pressable style={styles.btn} onPress={login} disabled={loading}>
            {loading ? <ActivityIndicator color="#143528" /> : <Text style={styles.btnText}>Intră</Text>}
          </Pressable>
          {message ? <Text style={styles.err}>{message}</Text> : null}
          <View style={styles.row}>
            <Pressable
              style={styles.chip}
              onPress={() => {
                setEmail("guest@adakeea.local");
                setPin("");
              }}
            >
              <Text>Guest</Text>
            </Pressable>
            <Pressable
              style={styles.chip}
              onPress={() => {
                setEmail("staff@adakeea.local");
                setPin("2468");
              }}
            >
              <Text>Staff</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (user.role === "GUEST") {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.pad}>
          <Text style={styles.brand}>Club Adakeea</Text>
          <Text style={styles.sub}>{user.name}</Text>
          <Text style={styles.points}>{user.points} pct</Text>
          {qrUrl ? <Image source={{ uri: qrUrl }} style={styles.qr} /> : <ActivityIndicator />}
          <Pressable style={styles.btn} onPress={loadGuestQr}>
            <Text style={styles.btnText}>Reînnoiește QR</Text>
          </Pressable>
          <Text selectable style={styles.token}>
            {qrToken}
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: "#143528" }]}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pad}>
        <Text style={[styles.brand, { color: "#c6d46a" }]}>Staff</Text>
        <Text style={{ color: "#c9d7c8", marginBottom: 12 }}>Alege nota POS, apoi lipește QR guest</Text>
        {sales.map((s) => (
          <Pressable
            key={s.externalId}
            disabled={s.attached}
            onPress={() => setSelected(s.externalId)}
            style={[
              styles.sale,
              selected === s.externalId && styles.saleSelected,
              s.attached && { opacity: 0.4 },
            ]}
          >
            <Text style={styles.saleTitle}>
              {s.label} · {s.paymentMethod}
            </Text>
            <Text style={styles.saleAmount}>
              {s.amount} {s.currency}
            </Text>
          </Pressable>
        ))}
        <TextInput
          style={[styles.input, { color: "#fff", borderColor: "rgba(255,255,255,0.2)" }]}
          placeholder="QR token guest"
          placeholderTextColor="#9bb09a"
          value={guestToken}
          onChangeText={setGuestToken}
          autoCapitalize="none"
        />
        <Pressable style={[styles.btn, { backgroundColor: "#c6d46a" }]} onPress={attach}>
          <Text style={styles.btnText}>Confirmă puncte</Text>
        </Pressable>
        {message ? <Text style={{ color: "#c6d46a", marginTop: 12 }}>{message}</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#e7ece4" },
  pad: { padding: 20 },
  brand: {
    fontSize: 34,
    fontWeight: "700",
    color: "#143528",
    marginBottom: 4,
  },
  sub: { color: "#3a4f45", marginBottom: 16 },
  points: { fontSize: 28, fontWeight: "700", color: "#143528", marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: "rgba(20,53,40,0.15)",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    backgroundColor: "rgba(255,255,255,0.7)",
  },
  btn: {
    backgroundColor: "#c6d46a",
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6,
  },
  btnText: { fontWeight: "700", color: "#143528" },
  err: { color: "#8b1e1e", marginTop: 10 },
  row: { flexDirection: "row", gap: 8, marginTop: 16 },
  chip: {
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  qr: { width: 280, height: 280, alignSelf: "center", borderRadius: 16, marginVertical: 16 },
  token: { fontSize: 10, color: "#3a4f45", marginTop: 12 },
  sale: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  saleSelected: { borderColor: "#c6d46a", backgroundColor: "rgba(198,212,106,0.15)" },
  saleTitle: { color: "#eef4ea", fontWeight: "600" },
  saleAmount: { color: "#fff", fontWeight: "700", fontSize: 18 },
});

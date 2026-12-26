import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera, Edit3, Plus, Search, Trash2, X } from "lucide-react-native";
import {
  createAdminFood,
  deleteAdminFood,
  fetchAdminFoods,
  resolveImageUrl,
  toggleFoodAvailability,
  updateAdminFood,
  type ApiFood,
} from "../services/api";
import { formatINR, THEME } from "../theme";
import { Card, EmptyState, OutlineButton, PrimaryButton } from "../components/UI";

const DEFAULT_CATEGORIES = [
  "Starters",
  "Chicken",
  "Mutton",
  "Seafood",
  "Biryani",
  "South Indian",
  "Dosa",
  "Parotta",
  "Grill",
  "Shawarma",
  "Special Dishes",
  "Beverages",
  "Other",
];

export function FoodsScreen() {
  const [foods, setFoods] = useState<ApiFood[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiFood | null>(null);
  const [fName, setFName] = useState("");
  const [fPrice, setFPrice] = useState("");
  const [fCat, setFCat] = useState("Chicken");
  const [fDesc, setFDesc] = useState("");
  const [fAvail, setFAvail] = useState(true);
  const [pickedImage, setPickedImage] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchAdminFoods({
          search: search.trim(),
          category: catFilter,
        });
        setFoods(res.foods);
        if (res.categories?.length) setCategories(res.categories);
      } catch (err) {
        Alert.alert("Foods Error", err instanceof Error ? err.message : "Load failed");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, catFilter]
  );

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setFName("");
    setFPrice("");
    setFCat(categories[0] || "Chicken");
    setFDesc("");
    setFAvail(true);
    setPickedImage(null);
    setModalOpen(true);
  };

  const openEdit = (f: ApiFood) => {
    setEditing(f);
    setFName(f.name);
    setFPrice(String(f.price));
    setFCat(f.category);
    setFDesc(f.shortDescription || "");
    setFAvail(f.isAvailable !== false);
    setPickedImage(null);
    setModalOpen(true);
  };

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setPickedImage({
        uri: asset.uri,
        name: asset.fileName || `food-${Date.now()}.jpg`,
        type: asset.mimeType || "image/jpeg",
      });
    }
  };

  const handleSave = async () => {
    const priceNum = Number(fPrice);
    if (!fName.trim() || !Number.isFinite(priceNum) || priceNum < 0) {
      Alert.alert("Invalid Input", "Enter a valid dish name and INR price.");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", fName.trim());
      fd.append("price", String(priceNum));
      fd.append("category", fCat);
      fd.append("shortDescription", fDesc.trim());
      fd.append("isAvailable", String(fAvail));
      if (pickedImage) {
        fd.append("image", pickedImage as unknown as Blob);
      }

      if (editing) {
        await updateAdminFood(editing._id || editing.id, fd);
      } else {
        await createAdminFood(fd);
      }
      setModalOpen(false);
      await load(true);
    } catch (err) {
      Alert.alert("Save Failed", err instanceof Error ? err.message : "Could not save dish");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (food: ApiFood, val: boolean) => {
    try {
      await toggleFoodAvailability(food._id || food.id, val);
      setFoods((prev) =>
        prev.map((x) =>
          (x._id || x.id) === (food._id || food.id) ? { ...x, isAvailable: val } : x
        )
      );
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Toggle failed");
    }
  };

  const handleDelete = (food: ApiFood) => {
    Alert.alert(`Delete ${food.name}?`, "Removes dish from customer menu.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteAdminFood(food._id || food.id);
            await load(true);
          } catch (err) {
            Alert.alert("Error", err instanceof Error ? err.message : "Delete failed");
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load(true)}
          tintColor={THEME.orange}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={styles.kicker}>LIVE WEBSITE &amp; POS SYNC</Text>
          <Text style={styles.pageTitle}>Food Menu ({foods.length})</Text>
        </View>
        <TouchableOpacity onPress={openAdd} style={styles.addBtn}>
          <Plus size={15} color="#FFF" />
          <Text style={styles.addBtnText}>Add Dish</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <Search size={16} color={THEME.inkMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search dishes..."
          placeholderTextColor={THEME.inkLight}
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {["All", ...categories].map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCatFilter(c)}
              style={[styles.chip, catFilter === c && styles.chipActive]}
            >
              <Text style={[styles.chipText, catFilter === c && { color: "#FFF" }]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {loading && foods.length === 0 ? (
        <ActivityIndicator size="large" color={THEME.orange} />
      ) : foods.length === 0 ? (
        <EmptyState title="No matching dishes" />
      ) : (
        foods.map((food) => {
          const uri = resolveImageUrl(food.image);
          return (
            <Card key={food._id || food.id} style={styles.foodCard}>
              <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                {uri ? (
                  <Image source={{ uri }} style={styles.img} />
                ) : (
                  <View style={[styles.img, { backgroundColor: THEME.peachTint }]} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{food.name}</Text>
                  <Text style={styles.cat}>{food.category}</Text>
                  <Text style={styles.price}>{formatINR(food.price)}</Text>
                </View>
                <Switch
                  value={food.isAvailable !== false}
                  onValueChange={(val) => handleToggle(food, val)}
                  trackColor={{ false: "#D1D5DB", true: "#FED7AA" }}
                  thumbColor={food.isAvailable !== false ? THEME.orange : "#9CA3AF"}
                />
              </View>

              <View style={styles.actions}>
                <OutlineButton
                  title="Edit"
                  onPress={() => openEdit(food)}
                  icon={<Edit3 size={13} color={THEME.ink} />}
                  style={{ flex: 1, paddingVertical: 8 }}
                />
                <OutlineButton
                  title="Delete"
                  danger
                  onPress={() => handleDelete(food)}
                  icon={<Trash2 size={13} color={THEME.redText} />}
                  style={{ paddingVertical: 8 }}
                />
              </View>
            </Card>
          );
        })
      )}

      {/* Add / Edit Modal */}
      <Modal
        visible={modalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>
                {editing ? "Edit Dish" : "Add New Dish"}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 430 }}>
              <TouchableOpacity onPress={pickPhoto} style={styles.photoPicker}>
                {pickedImage ? (
                  <Image source={{ uri: pickedImage.uri }} style={styles.previewImg} />
                ) : editing?.image ? (
                  <Image
                    source={{ uri: resolveImageUrl(editing.image) }}
                    style={styles.previewImg}
                  />
                ) : (
                  <View style={{ alignItems: "center", gap: 6 }}>
                    <Camera size={22} color={THEME.orange} />
                    <Text style={styles.pickText}>Tap to Choose Dish Photo</Text>
                  </View>
                )}
              </TouchableOpacity>

              <Text style={styles.label}>DISH NAME *</Text>
              <TextInput value={fName} onChangeText={setFName} placeholder="e.g. Chicken Biryani" style={styles.input} />

              <Text style={styles.label}>PRICE (INR) *</Text>
              <TextInput value={fPrice} onChangeText={setFPrice} keyboardType="numeric" placeholder="240" style={styles.input} />

              <Text style={styles.label}>CATEGORY</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  {categories.map((c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setFCat(c)}
                      style={[styles.chip, fCat === c && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, fCat === c && { color: "#FFF" }]}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={styles.label}>DESCRIPTION</Text>
              <TextInput
                value={fDesc}
                onChangeText={setFDesc}
                placeholder="Authentic spices & traditional flavours"
                style={styles.input}
              />

              <View style={styles.availRow}>
                <Text style={styles.availLabel}>Available on Menu</Text>
                <Switch
                  value={fAvail}
                  onValueChange={setFAvail}
                  trackColor={{ false: "#D1D5DB", true: "#FED7AA" }}
                  thumbColor={fAvail ? THEME.orange : "#9CA3AF"}
                />
              </View>
            </ScrollView>

            <PrimaryButton
              title={saving ? "Saving..." : editing ? "Save Dish" : "Add Dish"}
              loading={saving}
              onPress={handleSave}
              style={{ marginTop: 12 }}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: THEME.bg },
  container: { padding: 16, gap: 12, paddingBottom: 30 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  kicker: { fontSize: 10.5, fontWeight: "800", color: THEME.orange, letterSpacing: 1 },
  pageTitle: { fontSize: 22, fontWeight: "900", color: THEME.ink },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: THEME.orange,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
  },
  addBtnText: { color: "#FFF", fontSize: 12.5, fontWeight: "800" },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.card,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: THEME.ink, fontWeight: "600" },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  chipActive: { backgroundColor: THEME.orange, borderColor: THEME.orange },
  chipText: { fontSize: 12, fontWeight: "700", color: THEME.ink },
  foodCard: { padding: 12 },
  img: { width: 64, height: 64, borderRadius: 14 },
  name: { fontSize: 14.5, fontWeight: "800", color: THEME.ink },
  cat: { fontSize: 11.5, color: THEME.inkMuted, marginTop: 1 },
  price: { fontSize: 14, fontWeight: "900", color: THEME.orangeDark, marginTop: 3 },
  actions: { flexDirection: "row", gap: 8, marginTop: 10 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: THEME.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 28,
  },
  sheetHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sheetTitle: { fontSize: 17, fontWeight: "900", color: THEME.ink },
  photoPicker: {
    height: 130,
    borderRadius: 16,
    backgroundColor: THEME.peachStart,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#FAD9C1",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  previewImg: { width: "100%", height: "100%" },
  pickText: { fontSize: 12.5, fontWeight: "700", color: THEME.orangeDark },
  label: {
    fontSize: 10.5,
    fontWeight: "800",
    color: THEME.inkMuted,
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    backgroundColor: THEME.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: THEME.ink,
    fontWeight: "600",
  },
  availRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },
  availLabel: { fontSize: 13.5, fontWeight: "700", color: THEME.ink },
});

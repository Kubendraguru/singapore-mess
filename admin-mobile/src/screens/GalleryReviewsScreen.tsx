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
import { Camera, Check, EyeOff, Plus, Star, Trash2, X } from "lucide-react-native";
import {
  createAdminGalleryPhoto,
  deleteAdminGalleryPhoto,
  deleteAdminReview,
  fetchAdminGallery,
  fetchAdminReviews,
  moderateAdminReview,
  resolveImageUrl,
  updateAdminGalleryPhoto,
  type ApiGalleryPhoto,
  type ApiReview,
} from "../services/api";
import { THEME } from "../theme";
import { Badge, Card, EmptyState, OutlineButton, PeachCard, PrimaryButton } from "../components/UI";

export function GalleryReviewsScreen() {
  const [subTab, setSubTab] = useState<"gallery" | "reviews">("gallery");
  const [photos, setPhotos] = useState<ApiGalleryPhoto[]>([]);
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [reviewStats, setReviewStats] = useState({ total: 0, averageRating: 0 });
  const [reviewFilter, setReviewFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Add Gallery Photo Modal
  const [addOpen, setAddOpen] = useState(false);
  const [pTitle, setPTitle] = useState("");
  const [pTag, setPTag] = useState("Signatures");
  const [pSpan, setPSpan] = useState<"featured" | "wide" | "standard">("standard");
  const [picked, setPicked] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const [gRes, rRes] = await Promise.all([
          fetchAdminGallery(),
          fetchAdminReviews(reviewFilter),
        ]);
        setPhotos(gRes.photos || []);
        setReviews(rRes.reviews || []);
        setReviewStats(rRes.summary || { total: 0, averageRating: 0 });
      } catch (err) {
        Alert.alert("Load Error", err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [reviewFilter]
  );

  useEffect(() => {
    load();
  }, [load]);

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.85,
    });
    if (!res.canceled && res.assets[0]) {
      const a = res.assets[0];
      setPicked({
        uri: a.uri,
        name: a.fileName || `gallery-${Date.now()}.jpg`,
        type: a.mimeType || "image/jpeg",
      });
    }
  };

  const handleUploadPhoto = async () => {
    if (!pTitle.trim() || !picked) {
      Alert.alert("Missing Info", "Enter a title and pick a photo.");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", pTitle.trim());
      fd.append("tag", pTag.trim() || "Signatures");
      fd.append("spanSize", pSpan);
      fd.append("image", picked as unknown as Blob);
      await createAdminGalleryPhoto(fd);
      setAddOpen(false);
      setPTitle("");
      setPicked(null);
      await load(true);
    } catch (err) {
      Alert.alert("Upload Error", err instanceof Error ? err.message : "Failed to upload");
    } finally {
      setSaving(false);
    }
  };

  const togglePhotoActive = async (ph: ApiGalleryPhoto, nextVal: boolean) => {
    try {
      const fd = new FormData();
      fd.append("isActive", String(nextVal));
      await updateAdminGalleryPhoto(ph._id, fd);
      setPhotos((prev) =>
        prev.map((x) => (x._id === ph._id ? { ...x, isActive: nextVal } : x))
      );
    } catch {
      // ignore
    }
  };

  const removePhoto = (ph: ApiGalleryPhoto) => {
    Alert.alert(`Remove "${ph.title}"?`, "Deletes photo from homepage gallery.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteAdminGalleryPhoto(ph._id);
          await load(true);
        },
      },
    ]);
  };

  const setReviewStatus = async (
    id: string,
    status: "approved" | "hidden" | "pending"
  ) => {
    try {
      await moderateAdminReview(id, status);
      await load(true);
    } catch (err) {
      Alert.alert("Error", err instanceof Error ? err.message : "Moderation failed");
    }
  };

  const removeReview = (id: string) => {
    Alert.alert("Delete Review?", "This permanently removes the customer review.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteAdminReview(id);
          await load(true);
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.headerWrap}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.kicker}>WEBSITE SHOWCASE &amp; FEEDBACK</Text>
            <Text style={styles.pageTitle}>Gallery &amp; Reviews</Text>
          </View>
          {subTab === "gallery" ? (
            <TouchableOpacity onPress={() => setAddOpen(true)} style={styles.addBtn}>
              <Plus size={15} color="#FFF" />
              <Text style={styles.addBtnText}>Upload</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.segBar}>
          <TouchableOpacity
            onPress={() => setSubTab("gallery")}
            style={[styles.segBtn, subTab === "gallery" && styles.segBtnActive]}
          >
            <Text style={[styles.segText, subTab === "gallery" && styles.segTextActive]}>
              Gallery ({photos.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSubTab("reviews")}
            style={[styles.segBtn, subTab === "reviews" && styles.segBtnActive]}
          >
            <Text style={[styles.segText, subTab === "reviews" && styles.segTextActive]}>
              Reviews ({reviewStats.total})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 30 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={THEME.orange}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading && photos.length === 0 && reviews.length === 0 ? (
          <ActivityIndicator size="large" color={THEME.orange} />
        ) : subTab === "gallery" ? (
          photos.length === 0 ? (
            <EmptyState title="No gallery photos yet" />
          ) : (
            photos.map((ph) => (
              <Card key={ph._id} style={{ padding: 12 }}>
                <Image
                  source={{ uri: resolveImageUrl(ph.image) }}
                  style={styles.galleryImg}
                  resizeMode="cover"
                />
                <View style={styles.galFoot}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.galTitle}>{ph.title}</Text>
                    <Text style={styles.galSub}>
                      {ph.tag} · {ph.spanSize}
                    </Text>
                  </View>
                  <Switch
                    value={ph.isActive}
                    onValueChange={(v) => togglePhotoActive(ph, v)}
                    trackColor={{ false: "#D1D5DB", true: "#FED7AA" }}
                    thumbColor={ph.isActive ? THEME.orange : "#9CA3AF"}
                  />
                  <TouchableOpacity
                    onPress={() => removePhoto(ph)}
                    style={styles.delIcon}
                  >
                    <Trash2 size={15} color={THEME.redText} />
                  </TouchableOpacity>
                </View>
              </Card>
            ))
          )
        ) : (
          <>
            <PeachCard>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View>
                  <Text style={styles.kicker}>PUBLIC RATING</Text>
                  <Text style={{ fontSize: 28, fontWeight: "900", color: THEME.ink }}>
                    {Number(reviewStats.averageRating || 0).toFixed(1)} ★
                  </Text>
                </View>
                <Badge label={`${reviewStats.total} Total Reviews`} tone="orange" />
              </View>
            </PeachCard>

            <View style={{ flexDirection: "row", gap: 6 }}>
              {(["all", "pending", "approved", "hidden"] as const).map((st) => (
                <TouchableOpacity
                  key={st}
                  onPress={() => setReviewFilter(st)}
                  style={[styles.chip, reviewFilter === st && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      reviewFilter === st && { color: "#FFF" },
                    ]}
                  >
                    {st.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {reviews.length === 0 ? (
              <EmptyState title="No customer reviews in this filter" />
            ) : (
              reviews.map((rev) => {
                const rid = rev._id || rev.id || "";
                const tone =
                  rev.status === "approved"
                    ? "green"
                    : rev.status === "hidden"
                    ? "neutral"
                    : "amber";
                return (
                  <Card key={rid}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <View>
                        <Text style={styles.revName}>{rev.name}</Text>
                        <Text style={styles.revMeta}>
                          {rev.handle} {rev.dish ? `· ${rev.dish}` : ""}
                        </Text>
                      </View>
                      <Badge label={rev.status || "pending"} tone={tone} />
                    </View>

                    <View style={{ flexDirection: "row", gap: 2, marginTop: 6 }}>
                      {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          color={THEME.orange}
                          fill={THEME.orange}
                        />
                      ))}
                    </View>

                    <Text style={styles.revText}>{rev.message || rev.text}</Text>

                    <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
                      {rev.status !== "approved" ? (
                        <OutlineButton
                          title="Approve"
                          onPress={() => setReviewStatus(rid, "approved")}
                          icon={<Check size={13} color={THEME.greenText} />}
                          style={{ flex: 1, paddingVertical: 7 }}
                        />
                      ) : null}
                      {rev.status !== "hidden" ? (
                        <OutlineButton
                          title="Hide"
                          onPress={() => setReviewStatus(rid, "hidden")}
                          icon={<EyeOff size={13} color={THEME.inkMuted} />}
                          style={{ flex: 1, paddingVertical: 7 }}
                        />
                      ) : null}
                      <OutlineButton
                        title="Delete"
                        danger
                        onPress={() => removeReview(rid)}
                        icon={<Trash2 size={13} color={THEME.redText} />}
                        style={{ paddingVertical: 7 }}
                      />
                    </View>
                  </Card>
                );
              })
            )}
          </>
        )}
      </ScrollView>

      {/* Upload Gallery Photo Modal */}
      <Modal
        visible={addOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setAddOpen(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>Upload Gallery Photo</Text>
              <TouchableOpacity onPress={() => setAddOpen(false)}>
                <X size={20} color={THEME.ink} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={pickPhoto} style={styles.photoPicker}>
              {picked ? (
                <Image source={{ uri: picked.uri }} style={{ width: "100%", height: "100%" }} />
              ) : (
                <View style={{ alignItems: "center", gap: 6 }}>
                  <Camera size={22} color={THEME.orange} />
                  <Text style={{ fontSize: 12.5, fontWeight: "700", color: THEME.orangeDark }}>
                    Choose Photo from iPhone
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.label}>PHOTO TITLE *</Text>
            <TextInput value={pTitle} onChangeText={setPTitle} placeholder="e.g. Signature Mutton Biryani" style={styles.input} />

            <Text style={styles.label}>TAG</Text>
            <TextInput value={pTag} onChangeText={setPTag} placeholder="Signatures / Biryani / Grill" style={styles.input} />

            <Text style={styles.label}>GRID SPAN</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {(["standard", "wide", "featured"] as const).map((sp) => (
                <TouchableOpacity
                  key={sp}
                  onPress={() => setPSpan(sp)}
                  style={[styles.chip, pSpan === sp && styles.chipActive]}
                >
                  <Text style={[styles.chipText, pSpan === sp && { color: "#FFF" }]}>
                    {sp}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <PrimaryButton
              title={saving ? "Uploading..." : "Upload Photo"}
              loading={saving}
              onPress={handleUploadPhoto}
              style={{ marginTop: 14 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: THEME.bg },
  headerWrap: {
    backgroundColor: THEME.card,
    padding: 16,
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  kicker: { fontSize: 10.5, fontWeight: "800", color: THEME.orange, letterSpacing: 1 },
  pageTitle: { fontSize: 21, fontWeight: "900", color: THEME.ink },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: THEME.orange,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
  },
  addBtnText: { color: "#FFF", fontSize: 12.5, fontWeight: "800" },
  segBar: {
    flexDirection: "row",
    backgroundColor: THEME.inputBg,
    borderRadius: 99,
    padding: 4,
    marginTop: 10,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 99, alignItems: "center" },
  segBtnActive: { backgroundColor: THEME.orange },
  segText: { fontSize: 12, fontWeight: "700", color: THEME.inkMuted },
  segTextActive: { color: "#FFF", fontWeight: "800" },
  galleryImg: { width: "100%", height: 170, borderRadius: 14 },
  galFoot: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  galTitle: { fontSize: 14, fontWeight: "800", color: THEME.ink },
  galSub: { fontSize: 11, color: THEME.inkMuted, marginTop: 2 },
  delIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: THEME.redBg,
    alignItems: "center",
    justifyContent: "center",
  },
  chip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: "center",
  },
  chipActive: { backgroundColor: THEME.orange, borderColor: THEME.orange },
  chipText: { fontSize: 11, fontWeight: "800", color: THEME.ink },
  revName: { fontSize: 14, fontWeight: "800", color: THEME.ink },
  revMeta: { fontSize: 11.5, color: THEME.inkMuted, marginTop: 2 },
  revText: { fontSize: 12.5, color: THEME.ink, marginTop: 8, lineHeight: 18 },
  backdrop: { flex: 1, backgroundColor: "rgba(17,24,39,0.5)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: THEME.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    paddingBottom: 28,
  },
  sheetHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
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
  label: { fontSize: 10.5, fontWeight: "800", color: THEME.inkMuted, marginBottom: 5, marginTop: 10 },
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
});

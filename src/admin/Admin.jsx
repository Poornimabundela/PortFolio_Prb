import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { apiRequest, imageUrlFor, jsonBody, resumeUrlFor } from "../lib/api";
import { compressImage } from "../lib/compressImage";

function Admin({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then((account) => { if (active) setAdmin(account); })
      .catch(() => { if (active) setAdmin(null); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  if (checking) return <main className="admin-screen"><p className="admin-loading">Checking admin session…</p></main>;
  if (location.pathname.endsWith("/login")) {
    if (admin) return <Navigate to="/admin" replace />;
    return <Login onLogin={setAdmin} />;
  }
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children || <Dashboard admin={admin} onLogout={() => setAdmin(null)} />;
}

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    setError("");
    try {
      const account = await apiRequest("/auth/login", {
        method: "POST",
        body: jsonBody({ username: formData.get("username"), password: formData.get("password") }),
      });
      onLogin(account);
      navigate("/admin", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-screen admin-login-screen">
      <section className="admin-login-card">
        <Link className="admin-back-link" to="/">← Back to portfolio</Link>
        <p className="eyebrow"><span className="eyebrow-line" />PRIVATE AREA</p>
        <h1>Welcome back<span className="heading-period">.</span></h1>
        <p className="admin-subtitle">Sign in to manage your portfolio.</p>
        <form className="admin-form" onSubmit={submit}>
          <label>Username<input name="username" autoComplete="username" required maxLength="80" /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          {error && <p className="admin-alert" role="alert">{error}</p>}
          <button className="button button-primary admin-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}

function Dashboard({ admin, onLogout }) {
  const [tab, setTab] = useState("projects");
  const [projects, setProjects] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [hobbies, setHobbies] = useState([]);
  const [videos, setVideos] = useState([]);
  const [messages, setMessages] = useState([]);
  const [profile, setProfile] = useState({
    profileImageId: "",
    profileImageUrl: "",
    aboutImageId: "",
    aboutImageUrl: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [projectItems, achievementItems, hobbyItems, videoItems, messageItems, profileItem] = await Promise.all([
        apiRequest("/projects"),
        apiRequest("/achievements"),
        apiRequest("/hobbies"),
        apiRequest("/videos/admin"),
        apiRequest("/messages"),
        apiRequest("/profile"),
      ]);
      setProjects(projectItems);
      setAchievements(achievementItems);
      setHobbies(hobbyItems);
      setVideos(videoItems);
      setMessages(messageItems);
      setProfile(profileItem);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDashboard(); }, []);

  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      onLogout();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function startCreate() {
    setEditing(null);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  function startEdit(item) {
    setEditing(item);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  async function saveItem(values) {
    const collection = tab;
    const path = `/${collection}${editing ? `/${editing._id}` : ""}`;
    try {
      await apiRequest(path, {
        method: editing ? "PUT" : "POST",
        body: jsonBody(values),
      });
      if (values.imageId) {
        console.info("[image-flow] item save request finished", {
          collection,
          operation: editing ? "update" : "create",
          hasImageId: true,
        });
      }
      setFormOpen(false);
      setEditing(null);
      const label = collection === "projects" ? "Project" : collection === "hobbies" ? "Hobby" : collection === "videos" ? "Video" : "Achievement";
      setNotice(`${label} ${editing ? "updated" : "created"}.`);
      await loadDashboard();
    } catch (requestError) {
      if (values.imageId) {
        console.error("[image-flow] item save request failed", {
          collection,
          message: requestError.message,
        });
      }
      setError(requestError.message);
      throw requestError;
    }
  }

  async function deleteItem(item) {
    const label = tab === "projects" ? "project" : tab === "hobbies" ? "hobby" : tab === "videos" ? "video" : "achievement";
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    try {
      await apiRequest(`/${tab}/${item._id}`, { method: "DELETE" });
      setNotice(`${label[0].toUpperCase()}${label.slice(1)} deleted.`);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const collectionItems = tab === "projects" ? projects : tab === "hobbies" ? hobbies : tab === "videos" ? videos : achievements;
  const itemName = tab === "projects" ? "project" : tab === "hobbies" ? "hobby" : tab === "videos" ? "video" : "achievement";

  return (
    <main className="admin-screen">
      <header className="admin-header">
        <Link className="brand" to="/"><span className="brand-mark" aria-hidden="true">P</span><span>PORTFOLIO <span className="brand-divider">/</span> ADMIN</span></Link>
        <div className="admin-account"><span>{admin.username}</span><button className="admin-quiet-button" onClick={logout}>Sign out</button></div>
      </header>
      <div className="admin-main">
        <div className="admin-title-row">
          <div><p className="eyebrow"><span className="eyebrow-line" />CONTROL ROOM</p><h1>Dashboard<span className="heading-period">.</span></h1></div>
          <Link className="admin-preview-link" to="/">View portfolio ↗</Link>
        </div>
        <nav className="admin-tabs" aria-label="Dashboard sections">
          <button className={tab === "projects" ? "is-active" : ""} onClick={() => { setTab("projects"); setFormOpen(false); }}>Projects <span>{projects.length}</span></button>
          <button className={tab === "videos" ? "is-active" : ""} onClick={() => { setTab("videos"); setFormOpen(false); }}>Videos <span>{videos.length}</span></button>
          <button className={tab === "hobbies" ? "is-active" : ""} onClick={() => { setTab("hobbies"); setFormOpen(false); }}>Hobbies <span>{hobbies.length}</span></button>
          <button className={tab === "achievements" ? "is-active" : ""} onClick={() => { setTab("achievements"); setFormOpen(false); }}>Achievements <span>{achievements.length}</span></button>
          <button className={tab === "messages" ? "is-active" : ""} onClick={() => { setTab("messages"); setFormOpen(false); }}>Messages <span>{messages.length}</span></button>
          <button className={tab === "profile" ? "is-active" : ""} onClick={() => { setTab("profile"); setFormOpen(false); }}>Profile</button>
        </nav>
        {error && <p className="admin-alert" role="alert">{error}</p>}
        {notice && <p className="admin-notice" role="status">{notice}</p>}
        {tab !== "messages" && tab !== "profile" && (
          <div className="admin-list-heading">
            <div><h2>{tab === "projects" ? "Your projects" : tab === "hobbies" ? "Your hobbies" : tab === "videos" ? "Your videos" : "Your achievements"}</h2><p>Manage the content shown on your public portfolio.</p></div>
            <button className="button button-primary admin-add-button" onClick={startCreate}>＋ Add {itemName}</button>
          </div>
        )}
        {formOpen && tab !== "messages" && tab !== "profile" && (
          <ItemForm key={`${tab}-${editing?._id || "new"}`} type={tab} item={editing} onSave={saveItem} onCancel={() => { setFormOpen(false); setEditing(null); }} />
        )}
        {loading ? <div className="admin-state" role="status">Loading dashboard…</div> : null}
        {!loading && !error && tab === "messages" && (
          <section className="admin-panel">
            <div className="admin-list-heading"><div><h2>Inbox</h2><p>Messages submitted through your contact form.</p></div><button className="admin-quiet-button" onClick={loadDashboard}>Refresh</button></div>
            {messages.length === 0 ? <div className="admin-empty">No messages yet. New contact form submissions will appear here.</div> : (
              <div className="admin-messages">
                {messages.map((message) => (
                  <article className="admin-message" key={message._id}>
                    <div className="admin-message-heading"><div><h3>{message.name}</h3><a href={`mailto:${message.email}`}>{message.email}</a></div><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time></div>
                    <p>{message.message}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
        {!loading && !error && tab === "profile" && (
          <ProfileSettings profile={profile} onSave={async (photo) => {
            const updated = await apiRequest("/profile", {
              method: "PUT",
              body: jsonBody({ ...profile, ...photo }),
            });
            setProfile(updated);
            setNotice(photo.aboutImageId !== undefined
              ? photo.aboutImageId ? "About photo updated." : "About photo removed."
              : photo.profileImageId ? "Profile photo updated." : "Profile photo removed.");
          }} onResumeUpdated={(updated, message) => {
            setProfile(updated);
            setNotice(message);
          }} />
        )}
        {!loading && !error && tab !== "messages" && tab !== "profile" && !formOpen && (
          <section className="admin-item-list" aria-live="polite">
            {collectionItems.length === 0 ? (
              <div className="admin-empty">No {tab} yet. Add your first {itemName} to get started.</div>
            ) : collectionItems.map((item) => (
              <article className="admin-item" key={item._id}>
                {(tab === "projects" || tab === "hobbies" || tab === "videos") && (imageUrlFor(item.imageId || item.thumbnailId) || item.imageUrl) && <img src={imageUrlFor(item.imageId || item.thumbnailId) || item.imageUrl} alt="" />}
                <div className="admin-item-copy">
                  <h3>{item.title}{tab === "projects" && item.featured && <span className="admin-featured">Featured</span>}{tab === "videos" && <span className="admin-featured">{item.published ? "Published" : "Draft"}</span>}</h3>
                  <p>{tab === "hobbies" ? item.text : item.description}</p>
                  {tab === "projects" && item.techStack?.length > 0 && <span className="admin-item-meta">{item.techStack.join(" · ")}</span>}
                  {tab === "projects" && item.demoVideoUrl && <span className="admin-item-meta">Demo video added</span>}
                  {tab === "videos" && <span className="admin-item-meta">{item.source === "youtube" ? "YouTube" : "Cloudinary upload"}</span>}
                  {tab === "hobbies" && item.sourceName && <span className="admin-item-meta">Source: {item.sourceName}</span>}
                  {tab === "achievements" && <span className="admin-item-meta">{new Date(item.date).toLocaleDateString()}</span>}
                </div>
                <div className="admin-item-actions"><button className="admin-quiet-button admin-edit-button" type="button" onClick={() => startEdit(item)}>Edit</button><button className="admin-delete-button" type="button" onClick={() => deleteItem(item)}>Delete</button></div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

function ItemForm({ type, item, onSave, onCancel }) {
  const isProject = type === "projects";
  const isHobby = type === "hobbies";
  const isVideo = type === "videos";
  const typeLabel = isProject ? "project" : isHobby ? "hobby" : isVideo ? "video" : "achievement";
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imageNotice, setImageNotice] = useState("");
  const [videoSource, setVideoSource] = useState(item?.source || "youtube");
  const [published, setPublished] = useState(Boolean(item?.published));
  const [imagePreviewUrl, setImagePreviewUrl] = useState(imageUrlFor(isVideo ? item?.thumbnailId : item?.imageId) || item?.imageUrl || "");
  const [imageIds, setImageIds] = useState(() => ({
    imageId: item?.imageId || "",
    thumbnailId: item?.thumbnailId || "",
  }));
  const pendingImageIdRef = useRef("");
  const pendingVideoPublicIdRef = useRef("");

  async function discardPendingImage() {
    if (!pendingImageIdRef.current) return;
    await apiRequest(`/images/${pendingImageIdRef.current}`, { method: "DELETE" });
    pendingImageIdRef.current = "";
  }

  async function discardPendingVideo() {
    if (!pendingVideoPublicIdRef.current) return;
    await apiRequest("/uploads/video", {
      method: "DELETE",
      body: jsonBody({ cloudinaryPublicId: pendingVideoPublicIdRef.current }),
    });
    pendingVideoPublicIdRef.current = "";
  }

  async function uploadAsset(event, kind, fieldName) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setImageNotice("");
    try {
      if (kind === "image") await discardPendingImage();
      if (kind === "video") await discardPendingVideo();
      const data = new FormData();
      data.append(kind, kind === "image" ? await compressImage(file) : file);
      if (kind === "image") {
        console.info("[image-flow] React FormData ready", {
          field: kind,
          fileName: file.name,
          bytes: file.size,
          mime: file.type,
          hasFile: data.get(kind) instanceof File,
        });
        console.info("[image-flow] sending image upload request", { endpoint: "/uploads/image" });
      }
      const result = await apiRequest(`/uploads/${kind}`, { method: "POST", body: data });
      if (kind === "image") {
        if (!result.imageId) throw new Error("Image upload did not return an image ID");
        console.info("[image-flow] image upload response received", {
          hasImageId: Boolean(result.imageId),
          imageId: result.imageId || "",
        });
        setImageIds((current) => ({ ...current, [fieldName]: result.imageId }));
        if (event.target.form.elements.imageUrl) event.target.form.elements.imageUrl.value = "";
        pendingImageIdRef.current = result.imageId;
        setImagePreviewUrl(imageUrlFor(result.imageId));
        setImageNotice(`Image uploaded. Save the ${typeLabel} to add it to your portfolio.`);
      } else {
        event.target.form.elements[fieldName].value = result.videoUrl;
        event.target.form.elements.cloudinaryPublicId.value = result.cloudinaryPublicId;
        event.target.form.elements.videoSource.value = "upload";
        pendingVideoPublicIdRef.current = result.cloudinaryPublicId;
        setVideoSource("upload");
      }
    } catch (uploadError) {
      if (kind === "image") {
        console.error("[image-flow] image upload request failed", { message: uploadError.message });
      }
      setError(uploadError.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function clearImage(event, fieldName = "imageId", clearUrl = true) {
    const form = event.currentTarget.form;
    setImageIds((current) => ({ ...current, [fieldName]: "" }));
    if (clearUrl && form.elements.imageUrl) form.elements.imageUrl.value = "";
    setImagePreviewUrl("");
    discardPendingImage().catch((requestError) => setError(requestError.message));
  }

  async function cancelForm() {
    try {
      await discardPendingImage();
      await discardPendingVideo();
      onCancel();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const body = isProject ? {
      title: values.get("title"),
      description: values.get("description"),
      techStack: values.get("techStack").split(",").map((value) => value.trim()).filter(Boolean),
      imageId: values.get("imageId"),
      imageUrl: values.get("imageUrl"),
      demoVideoUrl: values.get("demoVideoUrl"),
      githubUrl: values.get("githubUrl"),
      liveUrl: values.get("liveUrl"),
      featured: values.get("featured") === "on",
    } : isHobby ? {
      title: values.get("title"),
      text: values.get("text"),
      imageId: values.get("imageId"),
      imageUrl: values.get("imageUrl"),
      linkUrl: values.get("linkUrl"),
      sourceName: values.get("sourceName"),
      sourceUrl: values.get("sourceUrl"),
    } : isVideo ? {
      title: values.get("title"),
      description: values.get("description"),
      projectUrl: values.get("projectUrl"),
      thumbnailId: values.get("thumbnailId"),
      source: values.get("videoSource"),
      videoUrl: values.get("videoSource") === "youtube" ? values.get("youtubeUrl") : values.get("videoUrl"),
      cloudinaryPublicId: values.get("videoSource") === "upload" ? values.get("cloudinaryPublicId") : "",
      published,
    } : {
      title: values.get("title"),
      description: values.get("description"),
      date: values.get("date"),
      certificateUrl: values.get("certificateUrl"),
    };
    setSaving(true);
    setError("");
    try {
      if (isVideo && body.source === "youtube") await discardPendingVideo();
      await onSave(body);
      pendingImageIdRef.current = "";
      pendingVideoPublicIdRef.current = "";
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-form admin-item-form" onSubmit={submit}>
      <div className="admin-form-heading"><h2>{item ? "Edit" : "Add"} {typeLabel}</h2><button className="admin-quiet-button" type="button" onClick={cancelForm}>Cancel</button></div>
      <label>Title<input name="title" defaultValue={item?.title || ""} maxLength={type === "achievements" ? "160" : "120"} required /></label>
      <label>{isHobby ? "Text" : "Description"}<textarea name={isHobby ? "text" : "description"} rows="4" defaultValue={isHobby ? item?.text || "" : item?.description || ""} maxLength="2000" required /></label>
      {isProject ? (
        <>
          <label>Technologies <span className="admin-label-hint">Separate with commas</span><input name="techStack" defaultValue={item?.techStack?.join(", ") || ""} placeholder="React, Node.js, MongoDB" /></label>
          <input name="imageId" type="hidden" value={imageIds.imageId} readOnly />
          <input name="imageUrl" type="hidden" defaultValue={item?.imageUrl || ""} />
          <label className="admin-file-label">Project image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadAsset(event, "image", "imageId")} disabled={uploading} /><span>JPG, PNG or WebP · up to 2 MB</span></label>
          {imagePreviewUrl && <div className="admin-image-preview"><img src={imagePreviewUrl} alt="Project image preview" /><button className="admin-delete-button" type="button" onClick={clearImage}>Clear image</button></div>}
          <label>Demo video URL<input name="demoVideoUrl" type="url" defaultValue={item?.demoVideoUrl || ""} placeholder="https://…" /></label>
          <label className="admin-file-label">Or upload a demo video<input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={(event) => uploadAsset(event, "video", "demoVideoUrl")} disabled={uploading} /><span>MP4, WebM or MOV · up to 50 MB · requires Cloudinary setup</span></label>
          <div className="admin-form-grid">
            <label>GitHub URL<input name="githubUrl" type="url" defaultValue={item?.githubUrl || ""} placeholder="https://github.com/…" /></label>
            <label>Live project URL<input name="liveUrl" type="url" defaultValue={item?.liveUrl || ""} placeholder="https://…" /></label>
          </div>
          <label className="admin-checkbox"><input name="featured" type="checkbox" defaultChecked={item?.featured || false} /> Feature this project first</label>
        </>
      ) : isHobby ? (
        <>
          <input name="imageId" type="hidden" value={imageIds.imageId} readOnly />
          <input name="imageUrl" type="hidden" defaultValue={item?.imageUrl || ""} />
          <label className="admin-file-label">Hobby image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadAsset(event, "image", "imageId")} disabled={uploading} /><span>JPG, PNG or WebP · up to 2 MB</span></label>
          {imagePreviewUrl && <div className="admin-image-preview"><img src={imagePreviewUrl} alt="Hobby image preview" /><button className="admin-delete-button" type="button" onClick={clearImage}>Clear image</button></div>}
          <label>Link URL<input name="linkUrl" type="url" defaultValue={item?.linkUrl || ""} placeholder="https://…" /></label>
          <div className="admin-form-grid">
            <label>Source name<input name="sourceName" defaultValue={item?.sourceName || ""} maxLength="120" /></label>
            <label>Source URL<input name="sourceUrl" type="url" defaultValue={item?.sourceUrl || ""} placeholder="https://…" /></label>
          </div>
        </>
      ) : isVideo ? (
        <>
          <label>Project link<input name="projectUrl" type="url" defaultValue={item?.projectUrl || ""} placeholder="https://…" /></label>
          <input name="thumbnailId" type="hidden" value={imageIds.thumbnailId} readOnly />
          <label className="admin-file-label">Thumbnail<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadAsset(event, "image", "thumbnailId")} disabled={uploading} /><span>JPG, PNG or WebP · up to 2 MB</span></label>
          {imagePreviewUrl && <div className="admin-image-preview"><img src={imagePreviewUrl} alt="Video thumbnail preview" /><button className="admin-delete-button" type="button" onClick={(event) => clearImage(event, "thumbnailId", false)}>Clear thumbnail</button></div>}
          <label>Video source<select name="videoSource" value={videoSource} onChange={(event) => setVideoSource(event.target.value)}><option value="youtube">YouTube link</option><option value="upload">Upload MP4 or WebM</option></select></label>
          {videoSource === "youtube" ? (
            <label>YouTube URL<input name="youtubeUrl" type="url" defaultValue={item?.source === "youtube" ? item.videoUrl : ""} placeholder="https://www.youtube.com/watch?v=…" required /></label>
          ) : (
            <>
              <input name="videoUrl" type="hidden" defaultValue={item?.source === "upload" ? item.videoUrl : ""} />
              <input name="cloudinaryPublicId" type="hidden" defaultValue={item?.source === "upload" ? item.cloudinaryPublicId : ""} />
              <label className="admin-file-label">MP4 or WebM video<input type="file" accept="video/mp4,video/webm,.mp4,.webm" onChange={(event) => uploadAsset(event, "video", "videoUrl")} disabled={uploading} /><span>MP4 or WebM · up to 100 MB · stored in Cloudinary</span></label>
              {!(item?.source === "upload" && item.videoUrl) && !pendingVideoPublicIdRef.current && <p className="admin-field-note">Upload a video before saving this item.</p>}
            </>
          )}
          <label className="admin-checkbox admin-video-publish-toggle">
            <input name="published" type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} role="switch" />
            <span>Public visibility</span>
            <strong>{published ? "Published" : "Draft"}</strong>
          </label>
        </>
      ) : (
        <>
          <label>Date earned<input name="date" type="date" defaultValue={item?.date ? new Date(item.date).toISOString().slice(0, 10) : ""} required /></label>
          <label>Certificate URL<input name="certificateUrl" type="url" defaultValue={item?.certificateUrl || ""} placeholder="https://…" /></label>
        </>
      )}
      {error && <p className="admin-alert" role="alert">{error}</p>}
      {imageNotice && <p className="admin-notice" role="status">{imageNotice}</p>}
      <div className="admin-form-actions"><button className="button button-primary" type="submit" disabled={saving || uploading}>{uploading ? "Uploading…" : saving ? "Saving…" : item ? "Save changes" : `Add ${typeLabel}`}</button></div>
    </form>
  );
}

function ProfileSettings({ profile, onSave, onResumeUpdated }) {
  return (
    <section className="admin-panel admin-profile-settings">
      <div className="admin-list-heading"><div><h2>Profile settings</h2><p>Manage your resume and the photos used across your portfolio.</p></div></div>
      <ResumeSetting profile={profile} onUpdated={onResumeUpdated} />
      <ThemeSongSetting profile={profile} onUpdated={(updated, message) => {
        onResumeUpdated(updated, message);
      }} />
      <div className="admin-profile-settings-grid">
        <ProfilePhotoSetting
          title="Hero profile photo"
          description="Shown in the homepage hero."
          imageId={profile.profileImageId}
          imageUrl={profile.profileImageUrl}
          onSave={(imageId) => onSave({ profileImageId: imageId, profileImageUrl: "" })}
        />
        <ProfilePhotoSetting
          title="About section photo"
          description="Shown in the About section."
          imageId={profile.aboutImageId}
          imageUrl={profile.aboutImageUrl}
          onSave={(imageId) => onSave({ aboutImageId: imageId, aboutImageUrl: "" })}
        />
      </div>
    </section>
  );
}

function ThemeSongSetting({ profile, onUpdated }) {
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function uploadSong(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const data = new FormData();
      data.append("song", file);
      const updated = await apiRequest("/profile/theme-song", { method: "POST", body: data });
      onUpdated(updated, "Theme song uploaded successfully.");
      setNotice("Theme song uploaded successfully.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function removeSong() {
    if (!window.confirm("Remove the theme song from your portfolio?")) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const updated = await apiRequest("/profile/theme-song", { method: "DELETE" });
      onUpdated(updated, "Theme song removed.");
      setNotice("Theme song removed.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-resume-setting" aria-labelledby="admin-theme-song-title">
      <div className="admin-list-heading">
        <div><h3 id="admin-theme-song-title">Hero theme song</h3><p>Upload one MP3 file up to 5 MB. It is stored in MongoDB GridFS.</p></div>
      </div>
      {profile.themeSongFileId ? (
        <div className="admin-resume-current">
          <div>
            <strong>{profile.themeSongFileName}</strong>
            <span>Uploaded {profile.themeSongUploadedAt ? new Date(profile.themeSongUploadedAt).toLocaleString() : "date unavailable"}</span>
          </div>
        </div>
      ) : <p className="admin-empty">No theme song uploaded. The hero play button stays hidden.</p>}
      <label className="admin-file-label">Upload or replace theme song<input type="file" accept="audio/mpeg,.mp3" onChange={uploadSong} disabled={uploading || saving} /><span>MP3 only · up to 5 MB</span></label>
      {profile.themeSongFileId && <button className="admin-delete-button" type="button" onClick={removeSong} disabled={uploading || saving}>Remove theme song</button>}
      {uploading && <p className="admin-state" role="status">Uploading theme song…</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {error && <p className="admin-alert" role="alert">{error}</p>}
    </section>
  );
}

function ResumeSetting({ profile, onUpdated }) {
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function uploadResume(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const data = new FormData();
      data.append("resume", file);
      const updated = await apiRequest("/profile/resume", { method: "POST", body: data });
      onUpdated(updated);
      setNotice(updated.cleanupWarning ? `Resume uploaded. ${updated.cleanupWarning}` : "Resume uploaded successfully.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function removeResume() {
    if (!window.confirm("Delete the uploaded resume? Visitors will no longer be able to download it.")) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const updated = await apiRequest("/profile/resume", { method: "DELETE" });
      onUpdated(updated);
      setNotice(updated.cleanupWarning ? `Resume removed. ${updated.cleanupWarning}` : "Resume removed.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-resume-setting" aria-labelledby="admin-resume-title">
      <div className="admin-list-heading">
        <div><h3 id="admin-resume-title">Resume</h3><p>Upload a PDF resume up to 5 MB. Visitors can download the latest version.</p></div>
      </div>
      {profile.resumeFileId ? (
        <div className="admin-resume-current">
          <div>
            <strong>{profile.resumeFileName}</strong>
            <span>Uploaded {profile.resumeUploadedAt ? new Date(profile.resumeUploadedAt).toLocaleString() : "date unavailable"}</span>
          </div>
          <a href={resumeUrlFor(true, profile.resumeUploadedAt)} target="_blank" rel="noopener noreferrer">Preview resume ↗</a>
        </div>
      ) : <p className="admin-empty">No resume uploaded.</p>}
      <label className="admin-file-label">Upload or replace resume<input type="file" accept="application/pdf,.pdf" onChange={uploadResume} disabled={uploading || saving} /><span>PDF only · up to 5 MB</span></label>
      {profile.resumeFileId && <button className="admin-delete-button" type="button" onClick={removeResume} disabled={uploading || saving}>Delete resume</button>}
      {uploading && <p className="admin-state" role="status">Uploading resume…</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {error && <p className="admin-alert" role="alert">{error}</p>}
    </section>
  );
}

function ProfilePhotoSetting({ title, description, imageId, imageUrl, onSave }) {
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const imagePreviewUrl = imageUrlFor(imageId) || imageUrl;

  async function uploadPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    let uploadedImageId = "";
    try {
      const data = new FormData();
      data.append("image", await compressImage(file));
      const result = await apiRequest("/uploads/image", { method: "POST", body: data });
      uploadedImageId = result.imageId;
      await onSave(result.imageId);
      uploadedImageId = "";
    } catch (requestError) {
      let cleanupMessage = "";
      if (uploadedImageId) {
        try {
          await apiRequest(`/images/${uploadedImageId}`, { method: "DELETE" });
        } catch (cleanupError) {
          cleanupMessage = ` The uploaded image could not be cleaned up: ${cleanupError.message}`;
        }
      }
      setError(`${requestError.message}${cleanupMessage}`);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function removePhoto() {
    setSaving(true);
    setError("");
    try {
      await onSave("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-profile-photo-setting">
      <div className="admin-profile-photo-heading"><h3>{title}</h3><p>{description}</p></div>
      {imagePreviewUrl
        ? <img className="admin-profile-preview" src={imagePreviewUrl} alt={`${title} preview`} />
        : <div className="admin-profile-placeholder">No photo uploaded</div>}
      <label className="admin-file-label">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} disabled={uploading || saving} /><span>JPG, PNG or WebP · up to 2 MB</span></label>
      {imagePreviewUrl && <button className="admin-delete-button" type="button" onClick={removePhoto} disabled={uploading || saving}>Remove photo</button>}
      {uploading && <p className="admin-state" role="status">Uploading photo…</p>}
      {error && <p className="admin-alert" role="alert">{error}</p>}
    </div>
  );
}

export default Admin;

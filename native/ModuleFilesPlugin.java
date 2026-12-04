package com.pulpitobible.app;

import android.app.Activity;
import android.content.Intent;
import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.webkit.MimeTypeMap;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "ModuleFiles")
public class ModuleFilesPlugin extends Plugin {
    private File backup;
    private boolean saving;
    private static final String PREFS = "pulpito_module_files";
    private static final String KEY_PATH = "pending_path";
    private static final String KEY_NAME = "pending_name";
    private static final String KEY_MIME = "pending_mime";
    private static final String KEY_URI = "pending_uri";

    @PluginMethod
    public synchronized void getPendingModule(PluginCall call) {
        try {
            SharedPreferences prefs = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            File pending = new File(prefs.getString(KEY_PATH, ""));
            String name = prefs.getString(KEY_NAME, "");
            String mime = prefs.getString(KEY_MIME, "application/octet-stream");
            if (pending.isFile() && pending.length() > 0) {
                com.getcapacitor.JSObject result = new com.getcapacitor.JSObject();
                result.put("available", true);
                result.put("processing", false);
                result.put("path", pending.getAbsolutePath());
                result.put("name", name);
                result.put("mimeType", mime);
                call.resolve(result);
                return;
            }
            Intent intent = getActivity() == null ? null : getActivity().getIntent();
            Uri uri = extractModuleUri(intent);
            if (uri == null) {
                com.getcapacitor.JSObject result = new com.getcapacitor.JSObject();
                result.put("available", false);
                result.put("processing", false);
                call.resolve(result);
                return;
            }
            String displayName = queryDisplayName(uri);
            String contentType = getContext().getContentResolver().getType(uri);
            if (contentType == null || contentType.isEmpty()) contentType = guessMime(displayName);
            File dir = new File(getContext().getCacheDir(), "incoming-modules");
            if (!dir.exists() && !dir.mkdirs()) throw new java.io.IOException("Não foi possível preparar a pasta temporária.");
            File temp = File.createTempFile("module-", ".part", dir);
            try (java.io.InputStream input = getContext().getContentResolver().openInputStream(uri);
                 FileOutputStream output = new FileOutputStream(temp)) {
                if (input == null) throw new java.io.IOException("O Android não conseguiu abrir o arquivo recebido.");
                byte[] buffer = new byte[65536];
                int size;
                long total = 0;
                while ((size = input.read(buffer)) != -1) {
                    total += size;
                    if (total > 220L * 1024L * 1024L) throw new java.io.IOException("O arquivo ultrapassa o limite de 220 MB.");
                    output.write(buffer, 0, size);
                }
                output.flush();
            } catch (Exception error) {
                temp.delete();
                throw error;
            }
            String safeName = sanitizeName(displayName);
            String suffix = safeName.contains(".") ? safeName.substring(safeName.lastIndexOf('.')) : ".bin";
            File ready = new File(dir, "received-" + System.currentTimeMillis() + suffix);
            if (!temp.renameTo(ready)) {
                try (FileInputStream input = new FileInputStream(temp); FileOutputStream output = new FileOutputStream(ready)) {
                    byte[] buffer = new byte[65536]; int size;
                    while ((size = input.read(buffer)) != -1) output.write(buffer, 0, size);
                }
                temp.delete();
            }
            prefs.edit().putString(KEY_PATH, ready.getAbsolutePath()).putString(KEY_NAME, safeName)
                .putString(KEY_MIME, contentType).putString(KEY_URI, uri.toString()).apply();
            com.getcapacitor.JSObject result = new com.getcapacitor.JSObject();
            result.put("available", true);
            result.put("processing", false);
            result.put("path", ready.getAbsolutePath());
            result.put("name", safeName);
            result.put("mimeType", contentType);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Não foi possível receber o arquivo externo.", error);
        }
    }

    @PluginMethod
    public synchronized void clearPendingModule(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String path = prefs.getString(KEY_PATH, "");
        if (path != null && !path.isEmpty()) new File(path).delete();
        prefs.edit().remove(KEY_PATH).remove(KEY_NAME).remove(KEY_MIME).remove(KEY_URI).apply();
        call.resolve();
    }

    private Uri extractModuleUri(Intent intent) {
        if (intent == null) return null;
        String action = intent.getAction();
        if (Intent.ACTION_VIEW.equals(action)) return intent.getData();
        if (Intent.ACTION_SEND.equals(action)) {
            Object stream = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (stream instanceof Uri) return (Uri) stream;
            return intent.getData();
        }
        if (Intent.ACTION_SEND_MULTIPLE.equals(action)) {
            java.util.ArrayList<Uri> streams = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (streams != null && !streams.isEmpty()) return streams.get(0);
        }
        return null;
    }

    private String queryDisplayName(Uri uri) {
        String name = null;
        try (android.database.Cursor cursor = getContext().getContentResolver().query(uri, null, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                int index = cursor.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME);
                if (index >= 0) name = cursor.getString(index);
            }
        } catch (Exception ignored) { }
        if (name == null || name.trim().isEmpty()) name = uri.getLastPathSegment();
        return sanitizeName(name == null ? "modulo-recebido.bin" : name);
    }

    private String guessMime(String name) {
        String ext = name != null && name.contains(".") ? name.substring(name.lastIndexOf(".") + 1).toLowerCase(java.util.Locale.ROOT) : "";
        String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        return type == null ? "application/octet-stream" : type;
    }

    private String sanitizeName(String name) {
        String raw = name == null ? "modulo-recebido.bin" : name;
        StringBuilder cleaned = new StringBuilder();
        for (int i = 0; i < raw.length(); i++) {
            char ch = raw.charAt(i);
            cleaned.append((ch < 32 || ch == 127 || "\\/:*?\"<>|".indexOf(ch) >= 0) ? '_' : ch);
        }
        String value = cleaned.toString().trim();
        if (value.isEmpty()) value = "modulo-recebido.bin";
        return value.length() > 180 ? value.substring(value.length() - 180) : value;
    }

    @PluginMethod
    public synchronized void beginBackup(PluginCall call) {
        if (saving) { call.reject("Há um backup em andamento."); return; }
        try {
            removeBackup();
            backup = File.createTempFile("pulpito-backup-", ".json", getContext().getCacheDir());
            call.resolve();
        } catch (Exception error) { call.reject("Não foi possível preparar o backup.", error); }
    }

    @PluginMethod
    public synchronized void appendBackup(PluginCall call) {
        if (backup == null || saving) { call.reject("Prepare o backup antes de gravar."); return; }
        String data = call.getString("data");
        if (data == null || data.length() > 262144) { call.reject("Parte do backup inválida."); return; }
        try (FileOutputStream stream = new FileOutputStream(backup, true)) {
            stream.write(Base64.decode(data, Base64.NO_WRAP));
            call.resolve();
        } catch (Exception error) { call.reject("Falha ao preparar os dados do backup.", error); }
    }

    @PluginMethod
    public synchronized void saveBackup(PluginCall call) {
        if (backup == null || backup.length() == 0 || saving) { call.reject("Backup indisponível."); return; }
        saving = true;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, "pulpito-bible-backup-" + new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.ROOT).format(new java.util.Date()) + ".json");
        try { startActivityForResult(call, intent, "backupDestination"); }
        catch (Exception error) { saving = false; call.reject("Não foi possível abrir o seletor de arquivos.", error); }
    }

    @ActivityCallback
    private void backupDestination(PluginCall call, ActivityResult result) {
        if (call == null) { synchronized (this) { saving = false; removeBackup(); } return; }
        Uri uri = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            synchronized (this) { saving = false; removeBackup(); }
            call.reject("Salvamento cancelado.", "CANCELLED");
            return;
        }
        getBridge().execute(() -> {
            try (FileInputStream input = new FileInputStream(backup);
                 OutputStream output = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                if (output == null) throw new java.io.IOException("Destino indisponível.");
                byte[] buffer = new byte[65536];
                int size;
                while ((size = input.read(buffer)) != -1) output.write(buffer, 0, size);
                output.flush();
                call.resolve();
            } catch (Exception error) {
                try { android.provider.DocumentsContract.deleteDocument(getContext().getContentResolver(), uri); }
                catch (Exception ignored) { }
                call.reject("Não foi possível salvar o backup. Escolha outra pasta ou confira o espaço disponível.", error);
            } finally {
                synchronized (this) { saving = false; removeBackup(); }
            }
        });
    }

    @PluginMethod
    public synchronized void discardBackup(PluginCall call) {
        if (!saving) removeBackup();
        call.resolve();
    }

    private void removeBackup() {
        if (backup != null) { backup.delete(); backup = null; }
    }
}

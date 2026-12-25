package io.github.maubelozsispec.supervivencia;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.speech.tts.TextToSpeech;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.WindowManager;
import android.widget.Toast;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Envoltorio Android de la guía «Supervivencia». La web completa va dentro del APK
 * (carpeta assets/www) y se sirve con WebViewAssetLoader: funciona sin conexión desde
 * la instalación, sin service worker.
 */
public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String INICIO = "https://" + HOST + "/assets/www/index.html";
    private static final int REQ_ARCHIVO = 1;
    private static final int REQ_GPS = 2;
    private static final int REQ_RUTA = 3;

    private WebView web;
    private WebViewAssetLoader cargador;
    private ValueCallback<Uri[]> callbackArchivo;
    private GeolocationPermissions.Callback callbackGps;
    private String origenGps;
    private TextToSpeech voz;
    private boolean vozLista = false;
    private SensorManager sensores;
    private SensorEventListener oyenteBrujula;
    private volatile float rumbo = -1f;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        web = new WebView(this);
        setContentView(web);

        cargador = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setTextZoom(100);

        web.addJavascriptInterface(new Puente(), "Android");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return cargador.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                abrirFuera(u);
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origen, GeolocationPermissions.Callback cb) {
                if (tieneGps()) {
                    cb.invoke(origen, true, false);
                } else {
                    origenGps = origen;
                    callbackGps = cb;
                    requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_GPS);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (callbackArchivo != null) callbackArchivo.onReceiveValue(null);
                callbackArchivo = cb;
                try {
                    startActivityForResult(p.createIntent(), REQ_ARCHIVO);
                } catch (Exception e) {
                    callbackArchivo = null;
                    Toast.makeText(MainActivity.this, "No se pudo abrir el selector de archivos", Toast.LENGTH_LONG).show();
                    return false;
                }
                return true;
            }
        });

        if (estado != null) web.restoreState(estado);
        else web.loadUrl(INICIO);
    }

    private boolean tieneGps() {
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private void abrirFuera(Uri u) {
        String esq = u.getScheme() == null ? "" : u.getScheme();
        Intent i;
        if (esq.equals("sms") || esq.equals("smsto")) {
            // sms:tel1,tel2?body=texto → app de mensajes con destinatarios y texto
            String ssp = u.getEncodedSchemeSpecificPart();
            String tels = ssp, cuerpo = null;
            int q = ssp.indexOf('?');
            if (q >= 0) {
                tels = ssp.substring(0, q);
                Uri tmp = Uri.parse("x://y?" + ssp.substring(q + 1));
                cuerpo = tmp.getQueryParameter("body");
            }
            i = new Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:" + Uri.decode(tels)));
            if (cuerpo != null) i.putExtra("sms_body", cuerpo);
        } else {
            i = new Intent(esq.equals("tel") ? Intent.ACTION_DIAL : Intent.ACTION_VIEW, u);
        }
        try {
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this, "No hay ninguna aplicación para abrir esto", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] permisos, int[] res) {
        if (req == REQ_GPS && callbackGps != null) {
            callbackGps.invoke(origenGps, tieneGps(), false);
            callbackGps = null;
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent datos) {
        if (req == REQ_ARCHIVO && callbackArchivo != null) {
            callbackArchivo.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, datos));
            callbackArchivo = null;
            return;
        }
        super.onActivityResult(req, res, datos);
    }

    @Override
    protected void onDestroy() {
        if (voz != null) voz.shutdown();
        if (sensores != null && oyenteBrujula != null) sensores.unregisterListener(oyenteBrujula);
        try { ((CameraManager) getSystemService(CAMERA_SERVICE)).setTorchMode(camaraFlash(), false); } catch (Exception ignored) { }
        super.onDestroy();
    }

    private String camaraFlash() throws Exception {
        CameraManager cm = (CameraManager) getSystemService(CAMERA_SERVICE);
        for (String id : cm.getCameraIdList()) {
            Boolean f = cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
            if (f != null && f) return id;
        }
        throw new Exception("sin flash");
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    /** Funciones que la web llama como window.Android.* */
    private class Puente {
        @JavascriptInterface
        public boolean guardarArchivo(String nombre, String texto) {
            String limpio = nombre.replaceAll("[^A-Za-z0-9._-]", "_");
            try {
                byte[] bytes = texto.getBytes(StandardCharsets.UTF_8);
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.MediaColumns.DISPLAY_NAME, limpio);
                    cv.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
                    cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                    if (uri == null) throw new Exception("sin uri");
                    try (OutputStream os = getContentResolver().openOutputStream(uri)) { os.write(bytes); }
                } else {
                    File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                        dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    }
                    if (dir != null && !dir.exists()) dir.mkdirs();
                    try (FileOutputStream os = new FileOutputStream(new File(dir, limpio))) { os.write(bytes); }
                }
                aviso("Copia guardada en Descargas: " + limpio);
                return true;
            } catch (Exception e) {
                aviso("No se pudo guardar la copia");
                return false;
            }
        }

        @JavascriptInterface
        public void compartir(String texto) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto);
            runOnUiThread(() -> {
                try { startActivity(Intent.createChooser(i, "Compartir")); }
                catch (Exception e) { aviso("No hay ninguna aplicación para compartir"); }
            });
        }

        @JavascriptInterface
        public boolean compartirArchivo(String nombre, String texto, String mime, String resumen) {
            try {
                File dir = new File(getCacheDir(), "compartir");
                if (!dir.exists()) dir.mkdirs();
                File f = new File(dir, nombre.replaceAll("[^A-Za-z0-9._-]", "_"));
                try (FileOutputStream os = new FileOutputStream(f)) { os.write(texto.getBytes(StandardCharsets.UTF_8)); }
                Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".archivos", f);
                Intent i = new Intent(Intent.ACTION_SEND).setType(mime == null || mime.isEmpty() ? "application/octet-stream" : mime)
                        .putExtra(Intent.EXTRA_STREAM, uri)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                if (resumen != null && !resumen.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, resumen);
                runOnUiThread(() -> {
                    try { startActivity(Intent.createChooser(i, "Compartir")); }
                    catch (Exception e) { aviso("No hay ninguna aplicación para compartir"); }
                });
                return true;
            } catch (Exception e) {
                aviso("No se pudo preparar el archivo");
                return false;
            }
        }

        /** Empieza a grabar la ruta. Devuelve false si falta el permiso (y lo pide). */
        @JavascriptInterface
        public boolean trackIniciar() {
            boolean gps = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            boolean notif = Build.VERSION.SDK_INT < 33
                    || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            if (!gps) {
                String[] p = Build.VERSION.SDK_INT >= 33
                        ? new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.POST_NOTIFICATIONS}
                        : new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION};
                runOnUiThread(() -> requestPermissions(p, REQ_RUTA));
                return false;
            }
            // Sin permiso de notificaciones se graba igual; solo no se ve el aviso.
            if (!notif) runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_RUTA));
            synchronized (TrackService.PUNTOS) { TrackService.PUNTOS.clear(); }
            TrackService.archivo(MainActivity.this).delete();
            Intent i = new Intent(MainActivity.this, TrackService.class);
            try {
                if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
                return true;
            } catch (Exception e) {
                aviso("No se pudo iniciar la grabación");
                return false;
            }
        }

        @JavascriptInterface
        public boolean trackActivo() {
            return TrackService.activo;
        }

        @JavascriptInterface
        public String trackPuntos(int desde) {
            TrackService.cargar(MainActivity.this);
            JSONArray a = new JSONArray();
            synchronized (TrackService.PUNTOS) {
                for (int k = Math.max(0, desde); k < TrackService.PUNTOS.size(); k++) {
                    double[] p = TrackService.PUNTOS.get(k);
                    JSONArray f = new JSONArray();
                    for (double v : p) { try { f.put(v); } catch (Exception ignored) { } }
                    a.put(f);
                }
            }
            return a.toString();
        }

        /** Para la grabación y devuelve todos los puntos. */
        @JavascriptInterface
        public String trackDetener() {
            stopService(new Intent(MainActivity.this, TrackService.class));
            TrackService.activo = false;
            String todos = trackPuntos(0);
            synchronized (TrackService.PUNTOS) { TrackService.PUNTOS.clear(); }
            TrackService.archivo(MainActivity.this).delete();
            return todos;
        }

        @JavascriptInterface
        public void mantenerPantalla(boolean si) {
            runOnUiThread(() -> {
                if (si) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** Flash de la cámara como linterna (no necesita permiso de cámara). */
        @JavascriptInterface
        public boolean linterna(boolean encender) {
            try {
                ((CameraManager) getSystemService(CAMERA_SERVICE)).setTorchMode(camaraFlash(), encender);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        /** Lee un texto con el motor de voz del móvil (sin internet si la voz está instalada). */
        @JavascriptInterface
        public boolean hablar(String texto) {
            runOnUiThread(() -> {
                if (voz == null) {
                    voz = new TextToSpeech(MainActivity.this, estado -> {
                        vozLista = estado == TextToSpeech.SUCCESS;
                        if (vozLista) {
                            voz.setLanguage(new Locale("es", "ES"));
                            voz.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "sv");
                        } else aviso("Este móvil no tiene voz instalada");
                    });
                } else if (vozLista) {
                    voz.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "sv");
                }
            });
            return true;
        }

        @JavascriptInterface
        public void callar() {
            runOnUiThread(() -> { if (voz != null) voz.stop(); });
        }

        /** Brújula con el sensor de orientación del móvil. Devuelve false si no hay sensor. */
        @JavascriptInterface
        public boolean brujulaIniciar() {
            if (sensores == null) sensores = (SensorManager) getSystemService(SENSOR_SERVICE);
            Sensor rot = sensores.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
            if (rot == null) return false;
            if (oyenteBrujula == null) {
                oyenteBrujula = new SensorEventListener() {
                    final float[] m = new float[9], o = new float[3];
                    @Override public void onSensorChanged(SensorEvent e) {
                        SensorManager.getRotationMatrixFromVector(m, e.values);
                        SensorManager.getOrientation(m, o);
                        rumbo = (float) ((Math.toDegrees(o[0]) + 360) % 360);
                    }
                    @Override public void onAccuracyChanged(Sensor s, int a) { }
                };
            }
            sensores.registerListener(oyenteBrujula, rot, SensorManager.SENSOR_DELAY_UI);
            return true;
        }

        @JavascriptInterface
        public float brujulaRumbo() {
            return rumbo;
        }

        @JavascriptInterface
        public void brujulaDetener() {
            if (sensores != null && oyenteBrujula != null) sensores.unregisterListener(oyenteBrujula);
            rumbo = -1f;
        }

        @JavascriptInterface
        public void imprimir() {
            runOnUiThread(() -> {
                PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE);
                PrintDocumentAdapter ad = web.createPrintDocumentAdapter("Supervivencia");
                pm.print("Supervivencia", ad, new PrintAttributes.Builder().build());
            });
        }

        private void aviso(String t) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, t, Toast.LENGTH_LONG).show());
        }
    }
}

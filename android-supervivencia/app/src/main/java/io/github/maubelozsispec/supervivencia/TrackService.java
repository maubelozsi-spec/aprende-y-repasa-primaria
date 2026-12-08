package io.github.maubelozsispec.supervivencia;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Graba la ruta con el GPS del móvil en un servicio en primer plano, así sigue con la
 * pantalla apagada. Solo usa el GPS (sin internet). Los puntos se guardan también en un
 * archivo para no perderlos si Android cierra la app.
 */
public class TrackService extends Service implements LocationListener {

    static final String CANAL = "ruta";
    static final int NOTIF = 7;
    static final String PARAR = "parar";

    /** [lat, lon, tiempo ms, altitud, precisión] */
    static final List<double[]> PUNTOS = new ArrayList<>();
    static volatile boolean activo = false;

    private LocationManager lm;

    static File archivo(android.content.Context c) { return new File(c.getFilesDir(), "ruta-actual.csv"); }

    /** Recupera los puntos del archivo (si Android reinició el proceso). */
    static void cargar(android.content.Context c) {
        synchronized (PUNTOS) {
            if (!PUNTOS.isEmpty()) return;
            File f = archivo(c);
            if (!f.exists()) return;
            try (BufferedReader r = new BufferedReader(new FileReader(f))) {
                String l;
                while ((l = r.readLine()) != null) {
                    String[] p = l.split(",");
                    if (p.length < 5) continue;
                    PUNTOS.add(new double[]{Double.parseDouble(p[0]), Double.parseDouble(p[1]),
                            Double.parseDouble(p[2]), Double.parseDouble(p[3]), Double.parseDouble(p[4])});
                }
            } catch (Exception ignored) { }
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && PARAR.equals(intent.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }
        crearCanal();
        Intent abrir = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, abrir, PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL) : new Notification.Builder(this);
        Notification n = b.setSmallIcon(android.R.drawable.ic_menu_mylocation)
                .setContentTitle("Grabando ruta")
                .setContentText("Supervivencia guarda tu recorrido con el GPS. Ábrela para terminar.")
                .setContentIntent(pi)
                .setOngoing(true)
                .build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIF, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
        else startForeground(NOTIF, n);

        cargar(this);
        activo = true;
        lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        try {
            lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 3000, 5, this, Looper.getMainLooper());
        } catch (SecurityException | IllegalArgumentException e) {
            activo = false;
            stopSelf();
        }
        return START_STICKY;
    }

    private void crearCanal() {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel c = new NotificationChannel(CANAL, "Grabación de rutas", NotificationManager.IMPORTANCE_LOW);
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(c);
    }

    @Override
    public void onLocationChanged(Location l) {
        if (l.hasAccuracy() && l.getAccuracy() > 50) return;
        double[] p = {l.getLatitude(), l.getLongitude(), l.getTime(),
                l.hasAltitude() ? l.getAltitude() : 0, l.hasAccuracy() ? l.getAccuracy() : 0};
        synchronized (PUNTOS) { PUNTOS.add(p); }
        try (FileWriter w = new FileWriter(archivo(this), true)) {
            w.write(String.format(Locale.US, "%.7f,%.7f,%.0f,%.1f,%.1f\n", p[0], p[1], p[2], p[3], p[4]));
        } catch (Exception ignored) { }
    }

    @Override public void onStatusChanged(String p, int s, Bundle b) { }
    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }

    @Override
    public void onDestroy() {
        activo = false;
        if (lm != null) lm.removeUpdates(this);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) { return null; }
}

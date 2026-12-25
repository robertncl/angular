package com.robertngo.angular;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Capacitor 9's SystemBars plugin needs this to report safe-area insets.
        EdgeToEdge.enable(this);
    }
}

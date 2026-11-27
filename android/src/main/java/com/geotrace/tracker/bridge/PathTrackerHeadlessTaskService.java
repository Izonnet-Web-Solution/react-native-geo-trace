package com.geotrace.tracker.bridge;

import android.content.Intent;
import android.os.Bundle;
import androidx.annotation.Nullable;
import com.facebook.react.HeadlessJsTaskService;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.jstasks.HeadlessJsTaskConfig;

/**
 * Android Background Headless Service for Custom Path Tracker.
 * Wakes up the React Native JavaScript engine even when the UI app is completely killed or swiped away.
 * Triggers the registered JavaScript headless task: 'PathTrackingHeadlessTask'.
 */
public class PathTrackerHeadlessTaskService extends HeadlessJsTaskService {
    public static final String TASK_NAME = "PathTrackingHeadlessTask";
    public static final long DEFAULT_TIMEOUT_MS = 60000L; // 60 seconds

    @Nullable
    @Override
    protected HeadlessJsTaskConfig getTaskConfig(Intent intent) {
        if (intent == null) {
            return null;
        }

        Bundle extras = intent.getExtras();
        return new HeadlessJsTaskConfig(
                TASK_NAME,
                extras != null ? Arguments.fromBundle(extras) : Arguments.createMap(),
                DEFAULT_TIMEOUT_MS,
                true // allowedInForeground
        );
    }
}

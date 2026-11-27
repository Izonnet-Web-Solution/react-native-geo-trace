package com.geotrace.tracker.bridge;

import androidx.annotation.Nullable;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.ReadableMapKeySetIterator;
import com.facebook.react.bridge.ReadableType;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeArray;
import com.facebook.react.bridge.WritableNativeMap;
import com.geotrace.tracker.storage.LocationRecord;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Iterator;

/**
 * High-performance, recursion-safe data converter between JSON models,
 * SQLite entity records, and React Native bridge types (WritableMap, WritableArray, ReadableMap).
 */
public final class MapConverter {

    private MapConverter() {
    }

    /**
     * Converts a standard org.json.JSONObject into a React Native WritableMap.
     */
    public static WritableMap toWritableMap(@Nullable JSONObject json) {
        if (json == null) {
            return new WritableNativeMap();
        }

        WritableMap map = new WritableNativeMap();
        Iterator<String> iterator = json.keys();

        while (iterator.hasNext()) {
            String key = iterator.next();
            Object value = json.opt(key);

            if (value == null || value == JSONObject.NULL) {
                map.putNull(key);
            } else if (value instanceof Boolean) {
                map.putBoolean(key, (Boolean) value);
            } else if (value instanceof Integer) {
                map.putInt(key, (Integer) value);
            } else if (value instanceof Long) {
                map.putDouble(key, ((Long) value).doubleValue());
            } else if (value instanceof Number) {
                map.putDouble(key, ((Number) value).doubleValue());
            } else if (value instanceof String) {
                map.putString(key, (String) value);
            } else if (value instanceof JSONObject) {
                map.putMap(key, toWritableMap((JSONObject) value));
            } else if (value instanceof JSONArray) {
                map.putArray(key, toWritableArray((JSONArray) value));
            } else {
                map.putString(key, value.toString());
            }
        }

        return map;
    }

    /**
     * Converts a standard org.json.JSONArray into a React Native WritableArray.
     */
    public static WritableArray toWritableArray(@Nullable JSONArray array) {
        if (array == null) {
            return new WritableNativeArray();
        }

        WritableArray list = new WritableNativeArray();
        for (int i = 0; i < array.length(); i++) {
            Object value = array.opt(i);

            if (value == null || value == JSONObject.NULL) {
                list.pushNull();
            } else if (value instanceof Boolean) {
                list.pushBoolean((Boolean) value);
            } else if (value instanceof Integer) {
                list.pushInt((Integer) value);
            } else if (value instanceof Long) {
                list.pushDouble(((Long) value).doubleValue());
            } else if (value instanceof Number) {
                list.pushDouble(((Number) value).doubleValue());
            } else if (value instanceof String) {
                list.pushString((String) value);
            } else if (value instanceof JSONObject) {
                list.pushMap(toWritableMap((JSONObject) value));
            } else if (value instanceof JSONArray) {
                list.pushArray(toWritableArray((JSONArray) value));
            } else {
                list.pushString(value.toString());
            }
        }

        return list;
    }

    /**
     * Converts a React Native ReadableMap into an org.json.JSONObject.
     */
    public static JSONObject toJson(@Nullable ReadableMap readableMap) throws JSONException {
        if (readableMap == null) {
            return new JSONObject();
        }

        JSONObject json = new JSONObject();
        ReadableMapKeySetIterator iterator = readableMap.keySetIterator();

        while (iterator.hasNextKey()) {
            String key = iterator.nextKey();
            ReadableType type = readableMap.getType(key);

            switch (type) {
                case Null:
                    json.put(key, JSONObject.NULL);
                    break;
                case Boolean:
                    json.put(key, readableMap.getBoolean(key));
                    break;
                case Number:
                    json.put(key, readableMap.getDouble(key));
                    break;
                case String:
                    json.put(key, readableMap.getString(key));
                    break;
                case Map:
                    json.put(key, toJson(readableMap.getMap(key)));
                    break;
                case Array:
                    json.put(key, toJson(readableMap.getArray(key)));
                    break;
            }
        }

        return json;
    }

    /**
     * Converts a React Native ReadableArray into an org.json.JSONArray.
     */
    public static JSONArray toJson(@Nullable ReadableArray readableArray) throws JSONException {
        if (readableArray == null) {
            return new JSONArray();
        }

        JSONArray array = new JSONArray();
        for (int i = 0; i < readableArray.size(); i++) {
            ReadableType type = readableArray.getType(i);

            switch (type) {
                case Null:
                    array.put(JSONObject.NULL);
                    break;
                case Boolean:
                    array.put(readableArray.getBoolean(i));
                    break;
                case Number:
                    array.put(readableArray.getDouble(i));
                    break;
                case String:
                    array.put(readableArray.getString(i));
                    break;
                case Map:
                    array.put(toJson(readableArray.getMap(i)));
                    break;
                case Array:
                    array.put(toJson(readableArray.getArray(i)));
                    break;
            }
        }

        return array;
    }

    /**
     * Converts a LocationRecord into the React Native LocationPoint WritableMap.
     */
    public static WritableMap locationRecordToMap(@Nullable LocationRecord record) {
        if (record == null) {
            return new WritableNativeMap();
        }

        JSONObject json = record.getJsonObject();
        if (json != null) {
            return toWritableMap(json);
        }

        WritableMap map = new WritableNativeMap();
        map.putString("uuid", record.getUuid());
        map.putDouble("timestamp", record.getTimestamp());
        return map;
    }

    /**
     * Converts an org.json.JSONObject into an Android Bundle for Headless Tasks.
     */
    public static android.os.Bundle jsonToBundle(@Nullable JSONObject json) {
        if (json == null) {
            return new android.os.Bundle();
        }

        android.os.Bundle bundle = new android.os.Bundle();
        Iterator<String> keys = json.keys();
        while (keys.hasNext()) {
            String key = keys.next();
            Object val = json.opt(key);

            if (val == null || val == JSONObject.NULL) {
                // Skip nulls in bundle
            } else if (val instanceof Boolean) {
                bundle.putBoolean(key, (Boolean) val);
            } else if (val instanceof Integer) {
                bundle.putInt(key, (Integer) val);
            } else if (val instanceof Long) {
                bundle.putDouble(key, ((Long) val).doubleValue());
            } else if (val instanceof Number) {
                bundle.putDouble(key, ((Number) val).doubleValue());
            } else if (val instanceof String) {
                bundle.putString(key, (String) val);
            } else if (val instanceof JSONObject) {
                bundle.putBundle(key, jsonToBundle((JSONObject) val));
            }
        }

        return bundle;
    }
}

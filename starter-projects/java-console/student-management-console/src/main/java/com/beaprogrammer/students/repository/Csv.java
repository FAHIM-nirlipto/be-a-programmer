package com.beaprogrammer.students.repository;

import java.util.ArrayList;
import java.util.List;

/**
 * A tiny CSV reader/writer. Real projects would use a library (e.g. Apache Commons CSV), but writing
 * one by hand shows why quoting matters: a name like {@code O'Brien, Jr.} contains a comma and would
 * otherwise break the columns.
 *
 * <p>Rules: a field containing a comma, a double quote or a line break is wrapped in double quotes,
 * and any double quote inside it is doubled ({@code "} becomes {@code ""}).
 */
final class Csv {

    private Csv() {
    }

    static String formatLine(List<String> fields) {
        List<String> escaped = new ArrayList<>();
        for (String field : fields) {
            escaped.add(escape(field == null ? "" : field));
        }
        return String.join(",", escaped);
    }

    static String escape(String field) {
        boolean needsQuotes = field.contains(",") || field.contains("\"")
                || field.contains("\n") || field.contains("\r");
        if (!needsQuotes) {
            return field;
        }
        return "\"" + field.replace("\"", "\"\"") + "\"";
    }

    static List<String> parseLine(String line) {
        List<String> fields = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;

        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (inQuotes) {
                if (c == '"' && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    current.append('"'); // an escaped quote ("")
                    i++;
                } else if (c == '"') {
                    inQuotes = false;    // closing quote
                } else {
                    current.append(c);
                }
            } else if (c == '"') {
                inQuotes = true;
            } else if (c == ',') {
                fields.add(current.toString());
                current.setLength(0);
            } else {
                current.append(c);
            }
        }
        fields.add(current.toString());
        return fields;
    }
}

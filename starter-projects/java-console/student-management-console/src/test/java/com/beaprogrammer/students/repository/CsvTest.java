package com.beaprogrammer.students.repository;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CsvTest {

    @Test
    void plainFieldsAreNotQuoted() {
        assertEquals("1,Ayesha,Khan", Csv.formatLine(List.of("1", "Ayesha", "Khan")));
    }

    @Test
    void fieldsWithCommasOrQuotesAreQuotedAndEscaped() {
        assertEquals("\"a,b\",\"say \"\"hi\"\"\"", Csv.formatLine(List.of("a,b", "say \"hi\"")));
    }

    @Test
    void parseIsTheInverseOfFormat() {
        List<String> fields = List.of("1", "O'Brien, III", "say \"hi\"", "", "x");
        assertEquals(fields, Csv.parseLine(Csv.formatLine(fields)));
    }
}

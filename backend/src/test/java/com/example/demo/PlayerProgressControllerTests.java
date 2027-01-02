package com.example.demo;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class PlayerProgressControllerTests {

    @Autowired MockMvc mvc;
    final ObjectMapper json = new ObjectMapper();

    // a new player signs up and signs in; returns the token
    String signUp(String email) throws Exception {
        String creds = "{\"email\":\"" + email + "\",\"password\":\"roma-753!\"}";
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(creds)).andExpect(status().isCreated());
        String login = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(creds.replace(email, email.toUpperCase())))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return json.readTree(login).get("token").asText();
    }

    String save(String token, String data, long revision, int expected) throws Exception {
        String body = json.writeValueAsString(java.util.Map.of("data", data, "revision", revision));
        return mvc.perform(put("/api/progress").header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().is(expected)).andReturn().getResponse().getContentAsString();
    }

    @Test
    void progressIsSavedAndAStaleSaveIsRefused() throws Exception {
        String token = signUp("p" + UUID.randomUUID() + "@example.com");
        mvc.perform(get("/api/progress").header("Authorization", "Bearer " + token)).andExpect(status().isNoContent());

        JsonNode first = json.readTree(save(token, "{\"tests\":{\"kingdom\":{\"score\":0.7}}}", 0, 200));
        assertThat(first.get("revision").asLong()).isEqualTo(1);
        // another phone, still on revision 0, is told to merge first and gets the newer copy
        JsonNode conflict = json.readTree(save(token, "{\"tests\":{}}", 0, 409));
        assertThat(conflict.get("data").asText()).contains("kingdom");
        assertThat(json.readTree(save(token, "{\"tests\":{\"kingdom\":{\"score\":0.9}}}", 1, 200)).get("revision").asLong()).isEqualTo(2);

        String loaded = mvc.perform(get("/api/progress").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertThat(json.readTree(loaded).get("data").asText()).contains("0.9");
    }

    @Test
    void progressNeedsASignedInPlayerAndValidJson() throws Exception {
        mvc.perform(get("/api/progress")).andExpect(status().isUnauthorized());
        String token = signUp("q" + UUID.randomUUID() + "@example.com");
        save(token, "not json", 0, 400);
        save(token, "[1,2]", 0, 400);
    }

    @Test
    void aPlayerCanDeleteTheirAccount() throws Exception {
        String email = "d" + UUID.randomUUID() + "@example.com", token = signUp(email);
        save(token, "{\"mode\":\"reader\"}", 0, 200);
        mvc.perform(get("/api/account").header("Authorization", "Bearer " + token)).andExpect(status().isOk());
        mvc.perform(delete("/api/account").header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON).content("{\"password\":\"wrong-pass!\"}"))
            .andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/account").header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON).content("{\"password\":\"roma-753!\"}"))
            .andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"" + email + "\",\"password\":\"roma-753!\"}"))
            .andExpect(status().isUnauthorized());
    }
}

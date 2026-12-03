package csd230.lab1;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Public synthetic signing fixture is scoped to this test only; never use as a production fallback.
@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:hostingtest;DB_CLOSE_DELAY=-1", "spring.datasource.username=sa", "spring.datasource.password=", "app.jwt.secret=cHVibGljLXRlc3Qtb25seXB1YmxpYy10ZXN0LW9ubHlwdWJsaWMtdGVzdC1vbmx5"})
@ActiveProfiles("render")
@AutoConfigureMockMvc(print = org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint.NONE)
class RenderHostingTests {
    @Autowired MockMvc mvc;
    @Test void exactDocumentGetAndHeadPathsForwardWithoutReplacingMvcOrApi() throws Exception {
        for (String p : new String[]{"/", "/inventory", "/add", "/magazines", "/login", "/cart"}) {
            mvc.perform(get(p)).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
            mvc.perform(head(p)).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
        }
        mvc.perform(get("/login").param("reauth","true")).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
        mvc.perform(get("/books")).andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("/login"));
        mvc.perform(get("/api/rest/books")).andExpect(status().isUnauthorized());
        mvc.perform(post("/inventory")).andExpect(status().isForbidden());
    }
}
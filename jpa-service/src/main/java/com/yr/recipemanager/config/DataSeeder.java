package com.yr.recipemanager.config;

import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.entity.UserEntity;
import com.yr.recipemanager.repository.RecipeRepository;
import com.yr.recipemanager.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * זורע משתמשי דמו (סיסמאות מוצפנות BCrypt) וכמה מתכונים לדוגמה.
 * admin / admin123  (ROLE_ADMIN)
 * user  / user123   (ROLE_USER)
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final RecipeRepository recipeRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminPassword;
    private final boolean seedDemoData;

    public DataSeeder(UserRepository userRepository,
                      RecipeRepository recipeRepository,
                      PasswordEncoder passwordEncoder,
                      @Value("${app.admin-password:admin123}") String adminPassword,
                      @Value("${app.seed-demo-data:true}") boolean seedDemoData) {
        this.userRepository = userRepository;
        this.recipeRepository = recipeRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminPassword = adminPassword;
        this.seedDemoData = seedDemoData;
    }

    @Override
    public void run(String... args) {
        // בענן: ADMIN_PASSWORD קובע את הסיסמה, ו-SEED_DEMO_DATA=false מדלג על משתמש ומתכוני הדוגמה
        seedUser("admin", adminPassword, List.of("ROLE_ADMIN"));
        if (!seedDemoData) {
            return;
        }
        seedUser("user", "user123", List.of("ROLE_USER"));

        if (recipeRepository.count() == 0) {
            // תמונות אמיתיות של אוכל לפי שם המנה (LoremFlickr)
            recipeRepository.save(recipe("Shakshuka", "Israeli classic of eggs poached in tomato sauce",
                    "Eggs, tomatoes, peppers, onion, garlic, paprika, cumin",
                    "1. Saute onion & peppers.\n2. Add tomatoes & spices.\n3. Crack eggs and poach.",
                    "Stew", 25, "admin", foodImg("shakshuka,eggs")));
            recipeRepository.save(recipe("Margherita Pizza", "Simple pizza with tomato, mozzarella and basil",
                    "Dough, tomato sauce, mozzarella, basil, olive oil",
                    "1. Stretch dough.\n2. Add sauce & cheese.\n3. Bake hot ~7 min.",
                    "Bread", 40, "admin", foodImg("pizza")));
            recipeRepository.save(recipe("Banana Pancakes", "Fluffy pancakes with mashed banana",
                    "Flour, banana, milk, egg, baking powder, sugar",
                    "1. Mix batter.\n2. Fry small rounds.\n3. Serve with maple syrup.",
                    "Dessert", 20, "user", foodImg("pancakes")));
            recipeRepository.save(recipe("Greek Salad", "Fresh salad with feta and olives",
                    "Cucumber, tomato, red onion, feta, olives, olive oil, oregano",
                    "1. Chop vegetables.\n2. Add feta & olives.\n3. Dress with oil & oregano.",
                    "Salad", 10, "user", foodImg("greek,salad")));
            recipeRepository.save(recipe("Hummus", "Creamy chickpea dip with tahini",
                    "Chickpeas, tahini, lemon, garlic, olive oil, cumin",
                    "1. Blend chickpeas with tahini.\n2. Add lemon & garlic.\n3. Drizzle olive oil.",
                    "Salad", 15, "admin", foodImg("hummus")));
            recipeRepository.save(recipe("Caesar Salad", "Crisp romaine with parmesan and croutons",
                    "Romaine, parmesan, croutons, Caesar dressing",
                    "1. Toss romaine with dressing.\n2. Add parmesan & croutons.",
                    "Salad", 12, "user", foodImg("caesar,salad")));
            recipeRepository.save(recipe("Beef Burger", "Juicy grilled beef burger",
                    "Beef patty, bun, lettuce, tomato, cheese, onion",
                    "1. Grill patty.\n2. Toast bun.\n3. Assemble with toppings.",
                    "Stew", 25, "admin", foodImg("burger")));
            recipeRepository.save(recipe("French Toast", "Golden toast soaked in egg and cinnamon",
                    "Bread, eggs, milk, cinnamon, butter, maple syrup",
                    "1. Whisk eggs & milk.\n2. Soak bread.\n3. Fry until golden.",
                    "Bread", 15, "user", foodImg("french,toast")));
            recipeRepository.save(recipe("Chocolate Cake", "Rich and moist chocolate cake",
                    "Flour, cocoa, sugar, eggs, butter, baking powder",
                    "1. Mix dry & wet.\n2. Bake 30 min.\n3. Frost & serve.",
                    "Cake", 60, "admin", foodImg("chocolate,cake")));
            recipeRepository.save(recipe("Sushi Rolls", "Homemade maki rolls",
                    "Rice, nori, salmon, cucumber, avocado, soy sauce",
                    "1. Cook rice.\n2. Roll with fillings.\n3. Slice & serve.",
                    "Other", 45, "user", foodImg("sushi")));
            log.info("Seeded demo recipes");
        }
    }

    private String foodImg(String tags) {
        return "https://loremflickr.com/400/250/food," + tags;
    }

    private Recipe recipe(String title, String desc, String ingredients,
                          String instructions, String category, int prep, String owner, String imageUrl) {
        Recipe r = new Recipe();
        r.setTitle(title);
        r.setDescription(desc);
        r.setIngredients(ingredients);
        r.setInstructions(instructions);
        r.setCategory(category);
        r.setPrepTimeMinutes(prep);
        r.setOwner(owner);
        r.setImageUrl(imageUrl);
        return r;
    }

    private void seedUser(String username, String rawPassword, List<String> roles) {
        if (userRepository.findByUsername(username).isPresent()) {
            return;
        }
        UserEntity user = new UserEntity();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRoles(roles);
        user.setCreatedAt(java.time.Instant.now());
        userRepository.save(user);
        log.info("Seeded user '{}' with roles {}", username, roles);
    }
}

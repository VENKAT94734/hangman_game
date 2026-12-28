import random

# Predefined list of 5 words as specified
WORDS = ["python", "coding", "module", "string", "syntax"]
MAX_ATTEMPTS = 6

HANGMAN_STAGES = [
    """
       ------
       |    |
       |
       |
       |
       |
    --------
    """,
    """
       ------
       |    |
       |    O
       |
       |
       |
    --------
    """,
    """
       ------
       |    |
       |    O
       |    |
       |
       |
    --------
    """,
    """
       ------
       |    |
       |    O
       |   /|
       |
       |
    --------
    """,
    """
       ------
       |    |
       |    O
       |   /|\
       |
       |
    --------
    """,
    """
       ------
       |    |
       |    O
       |   /|\
       |   /
       |
    --------
    """,
    """
       ------
       |    |
       |    O
       |   /|\
       |   / \
       |
    --------
    """
]


def get_valid_guess(guessed_letters):
    """Prompt the user until a single, new alphabetic letter is entered."""
    while True:
        guess = input("Enter a letter: ").strip().lower()

        if len(guess) != 1 or not guess.isalpha():
            print("Invalid input. Please enter a single letter (a-z).")
        elif guess in guessed_letters:
            print(f"You already guessed '{guess}'. Try a different letter.")
        else:
            return guess


def display_state(secret_word, guessed_letters, incorrect_guesses):
    """Render the current Hangman stage, word progress, and guess history."""
    print(HANGMAN_STAGES[incorrect_guesses])

    display_word = [
        letter if letter in guessed_letters else "_"
        for letter in secret_word
    ]
    print("Word: " + " ".join(display_word))
    print(f"Guessed letters: {', '.join(sorted(guessed_letters)) or 'None'}")
    print(f"Remaining attempts: {MAX_ATTEMPTS - incorrect_guesses}\n")


def play_game():
    """Run a single round of Hangman."""
    secret_word = random.choice(WORDS)
    guessed_letters = []
    incorrect_guesses = 0

    print("\n=== WELCOME TO HANGMAN ===")
    print("Guess the word one letter at a time.")
    print(f"You have {MAX_ATTEMPTS} incorrect guesses allowed.\n")

    while incorrect_guesses < MAX_ATTEMPTS:
        display_state(secret_word, guessed_letters, incorrect_guesses)
        guess = get_valid_guess(guessed_letters)
        guessed_letters.append(guess)

        if guess in secret_word:
            print(f"\nGood job! '{guess}' is in the word.")
        else:
            incorrect_guesses += 1
            print(f"\nSorry, '{guess}' is not in the word.")

        # Check win condition: all letters in secret_word have been guessed
        if all(letter in guessed_letters for letter in secret_word):
            display_state(secret_word, guessed_letters, incorrect_guesses)
            print(f"Congratulations! You guessed the word: '{secret_word.upper()}'!")
            return

    # Loss condition
    display_state(secret_word, guessed_letters, incorrect_guesses)
    print(f"Game Over! The word was: '{secret_word.upper()}'.")


def main():
    """Main entry point with a replay loop."""
    while True:
        play_game()
        replay = input("\nDo you want to play again? (y/n): ").strip().lower()
        if replay != "y":
            print("Thanks for playing! Goodbye.")
            break


if __name__ == "__main__":
    main()

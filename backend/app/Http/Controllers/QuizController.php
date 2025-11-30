<?php

namespace App\Http\Controllers;

use App\Models\Quiz;
use App\Models\Question;
use App\Models\Option;
use App\Models\QuizResult;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    // 1. Liste des quizzes d'un cours
    public function index($courseId)
    {
        return Quiz::with('questions.options')
                   ->where('course_id', $courseId)
                   ->get();
    }

    // 2. Voir un quiz spécifique (QuizTake)
    public function show($id)
    {
        $quiz = Quiz::with('questions.options')->findOrFail($id);
        return response()->json($quiz);
    }

    // 3. Soumettre un quiz (correction finale)
public function submit(Request $request, $id)
{
    $user = $request->user();
    if (!$user) {
        return response()->json(['error' => 'Non authentifié'], 401);
    }

    $quiz = Quiz::with('questions.options')->findOrFail($id);
    $answers = $request->input('answers', []);
    $score = 0;
    $results = [];

    foreach ($quiz->questions as $question) {
        // On force un ordre stable des options (par ID)
        $options = $question->options->sortBy('id')->values();
        $optionTexts = $options->pluck('option_text')->toArray();

        // Trouver l'index de la bonne réponse
        $correctIndex = null;
        foreach ($options as $index => $opt) {
            if ($opt->is_correct) {
                $correctIndex = $index;
                break;
            }
        }

        // Réponse de l'utilisateur
        $userAnswer = collect($answers)->firstWhere('question_id', $question->id);
        $userIndex = $userAnswer['selected_option'] ?? null;

        $isCorrect = $userIndex !== null && $correctIndex !== null && $userIndex === $correctIndex;
        if ($isCorrect) $score++;

        $results[] = [
            'question_id' => $question->id,
            'question_text' => $question->question_text,
            'user_answer' => $userIndex,
            'correct_answer' => $correctIndex,
            'is_correct' => $isCorrect,
            'options' => $optionTexts // [0 => "Paris", 1 => "Londres", ...]
        ];
    }

    // Sauvegarde
    \App\Models\QuizResult::updateOrCreate(
        ['quiz_id' => $id, 'student_id' => $user->id],
        ['score' => $score]
    );

    return response()->json([
        'score' => $score,
        'total' => $quiz->questions->count(),
        'percentage' => $quiz->questions->count() > 0 ? round(($score / $quiz->questions->count()) * 100) : 0,
        'results' => $results
    ]);
}   // 4. store() – déjà bon, je le laisse propre
    public function store(Request $request)
    {
        if ($request->user()->role !== 'teacher') {
            return response()->json(['error' => 'Seul un enseignant peut créer un quiz'], 403);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'deadline' => 'required|date',
            'course_id' => 'required|exists:courses,id',
            'questions' => 'required|array|min:1',
            'questions.*.question_text' => 'required|string',
            'questions.*.options' => 'required|array|size:4',
            'questions.*.correct_option' => 'required|integer|between:0,3',
        ]);

        $quiz = Quiz::create([
            'title' => $request->title,
            'deadline' => $request->deadline,
            'course_id' => $request->course_id,
            'teacher_id' => $request->user()->id,
        ]);

        foreach ($request->questions as $q) {
            $question = Question::create([
                'quiz_id' => $quiz->id,
                'question_text' => $q['question_text']
            ]);

            foreach ($q['options'] as $index => $text) {
                Option::create([
                    'question_id' => $question->id,
                    'option_text' => $text,
                    'is_correct' => $index == $q['correct_option']
                ]);
            }
        }

        return response()->json(['message' => 'Quiz créé avec succès !'], 201);
    }
}
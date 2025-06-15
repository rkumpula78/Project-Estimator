from estimator import create_app, initialize_database

app = create_app()

if __name__ == '__main__':
    with app.app_context():
        initialize_database()
        print("\u2705 Database initialized")
    print("\ud83d\ude80 Starting Flask server on http://localhost:5001")
    app.run(debug=True, host='0.0.0.0', port=5001)

class Feedback {
    constructor(name, email, consent) {
        this.name = name;
        this.email = email;
        this.consent = consent;
    }

    print() {
        console.log(
            `Обратная связь
Имя: ${this.name}
Электронная почта: ${this.email}
Согласие на обработку данных: ${this.consent ? 'Да' : 'Нет'}`
        );
    }
}

const form = document.getElementById('feedback-form');
const fields = [form.elements.name, form.elements.email, form.elements.consent];
const submitButton = form.querySelector('button[type="submit"]');
const status = document.getElementById('form-status');

function validateField(field) {
    let message = '';

    if (field.name === 'name' && field.value.trim() === '') {
        message = 'Введите имя.';
    } else if (field.name === 'email' && !field.validity.valid) {
        message = 'Введите корректную почту, например name@example.com.';
    } else if (field.name === 'consent' && !field.checked) {
        message = 'Для отправки необходимо согласие на обработку данных.';
    }

    document.getElementById(field.name + '-hint').textContent = message;
    field.setAttribute('aria-invalid', String(message !== ''));
    return message === '';
}

form.addEventListener('input', function (event) {
    if (fields.includes(event.target)) {
        validateField(event.target);
        status.textContent = '';
    }
});

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (submitButton.disabled) {
        return;
    }

    const results = fields.map(validateField);
    if (results.includes(false)) {
        status.textContent = 'Исправьте ошибки в форме.';
        fields[results.indexOf(false)].focus();
        return;
    }

    const feedback = new Feedback(
        form.elements.name.value.trim(),
        form.elements.email.value.trim(),
        form.elements.consent.checked
    );

    feedback.print();
    submitButton.disabled = true;
    status.textContent = 'Отправка данных...';

    try {
        const response = await fetch('http://localhost:8000/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(feedback),
            signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) {
            throw new Error('Ошибка сервера: ' + response.status);
        }

        status.textContent = 'Данные формы успешно отправлены.';
    } catch (error) {
        status.textContent = 'Не удалось отправить данные. Проверьте запуск сервера и повторите отправку.';
        console.error('Ошибка отправки формы:', error);
    } finally {
        submitButton.disabled = false;
    }
});

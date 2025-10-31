/* ===================================
   NovaMed University - AI Assistant
   With Free AI API (No Google Key Needed)
=================================== */

console.log('🚀 AI Assistant with Free API started');

let isTyping = false;

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM loaded');
    initializeAIAssistant();
});

function initializeAIAssistant() {
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendButton');
    
    if (chatInput && sendButton) {
        chatInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                sendMessage();
            }
        });
        
        sendButton.addEventListener('click', sendMessage);
        console.log('✅ AI Assistant ready!');
    }
}

async function sendMessage() {
    const chatInput = document.getElementById('chatInput');
    const userMessage = chatInput.value.trim();
    
    if (userMessage === '' || isTyping) return;
    
    displayMessage(userMessage, 'user');
    chatInput.value = '';
    
    try {
        console.log('🔗 Calling Free AI API...');
        const aiResponse = await callFreeAI(userMessage);
        displayMessage(aiResponse, 'ai');
    } catch (error) {
        console.error('❌ AI Error:', error);
        const fallback = getSmartResponse(userMessage);
        displayMessage(fallback, 'ai');
    }
}

async function callFreeAI(userMessage) {
    // 🔄 Пробуем разные бесплатные AI API
    const apis = [
        {
            name: 'Hugging Face',
            url: 'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
            method: 'POST',
            headers: {
                'Authorization': 'Bearer hf_free_key',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: userMessage,
                parameters: {
                    max_length: 200,
                    temperature: 0.7
                }
            })
        },
        {
            name: 'DeepAI',
            url: 'https://api.deepai.org/api/text-generator',
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `text=${encodeURIComponent(userMessage)}`
        },
        {
            name: 'OpenAI Compatible',
            url: 'https://api.openai-proxy.org/v1/chat/completions',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a medical AI assistant. Provide helpful, accurate information about medicine and health.'
                    },
                    {
                        role: 'user', 
                        content: userMessage
                    }
                ],
                max_tokens: 300
            })
        }
    ];
    
    for (const api of apis) {
        try {
            console.log(`🔄 Trying: ${api.name}`);
            
            const response = await fetch(api.url, {
                method: api.method,
                headers: api.headers,
                body: api.body
            });
            
            console.log(`📨 ${api.name} status:`, response.status);
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ Success with:', api.name);
                
                if (api.name === 'Hugging Face' && data.generated_text) {
                    return data.generated_text;
                } else if (api.name === 'DeepAI' && data.output) {
                    return data.output;
                } else if (api.name === 'OpenAI Compatible' && data.choices?.[0]?.message?.content) {
                    return data.choices[0].message.content;
                }
            }
            
        } catch (error) {
            console.log(`❌ ${api.name} failed:`, error.message);
            continue;
        }
    }
    
    throw new Error('All free APIs failed');
}

function getSmartResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    
    // Очень умные и детальные локальные ответы
    const medicalKnowledge = {
        'сердце': `❤️ **СЕРДЦЕ - Детальное объяснение:**

**Анатомия:**
• 4 камеры: правое предсердие, правый желудочек, левое предсердие, левый желудочек
• 4 клапана: трикуспидальный, легочный, митральный, аортальный
• Стенки: эпикард, миокард, эндокард

**Физиология:**
• Сердечный цикл: систола (0.3 сек) + диастола (0.5 сек)
• Кровообращение: малый круг (легкие) + большой круг (организм)
• Электрическая система: SA-узел → AV-узел → пучок Гиса

**Интересные факты:**
• 💓 100,000 ударов/день
• ⏱️ 5-6 литров крови/минуту
• 🔋 20% кислорода организма`,

        'легк': `🫁 **ЛЁГКИЕ - Полное руководство:**

**Строение:**
• Правое легкое: 3 доли (верхняя, средняя, нижняя)
• Левое легкое: 2 доли (верхняя, нижняя) + сердечная вырезка
• Бронхиальное дерево: трахея → бронхи → бронхиолы → альвеолы

**Газообмен:**
• Альвеолы: 300-500 миллионов, общая площадь 70-100 м²
• Диффузия: O₂ → кровь, CO₂ → альвеолы
• Дыхательные мышцы: диафрагма, межреберные

**Жизненная емкость:**
• 🎯 4-6 литров у взрослого
• 📊 Дыхательный объем: 500 мл
• 🔄 12-20 дыханий/минуту`,

        'диабет': `🩸 **ДИАБЕТ - Комплексный обзор:**

**Тип 1 (10% случаев):**
• Причина: аутоиммунное разрушение β-клеток поджелудочной
• Лечение: инсулинотерапия
• Дебют: обычно в детстве/юности

**Тип 2 (90% случаев):**
• Причина: инсулинорезистентность + относительная недостаточность инсулина
• Факторы риска: ожирение, малоподвижность, наследственность
• Лечение: диета, упражнения, пероральные препараты, инсулин

**Диагностика:**
• Глюкоза натощак: ≥7.0 ммоль/л
• HbA1c: ≥6.5%
• ОГТТ: ≥11.1 ммоль/л через 2 часа`,

        'мозг': `🧠 **МОЗГ - Неврология простыми словами:**

**Отделы мозга:**
• Большие полушария: мышление, речь, сознание
• Мозжечок: координация, баланс
• Ствол мозга: дыхание, сердцебиение, рефлексы
• Лимбическая система: эмоции, память

**Нейроны и синапсы:**
• Клетки: 86 миллиардов нейронов
• Связи: 100 триллионов синапсов
• Скорость: 120 м/с (скорость нервного импульса)

**Нейромедиаторы:**
• 🎯 Дофамин - мотивация, reward система
• 😊 Серотонин - настроение, сон
• 🧠 Ацетилхолин - обучение, память
• 🚦 ГАМК - торможение, релаксация`,

        'иммунит': `🛡️ **ИММУННАЯ СИСТЕМА - Защита организма:**

**Врожденный иммунитет:**
• Клетки: нейтрофилы, макрофаги, натуральные киллеры
• Быстрый ответ: 0-4 часа
• Неспецифическая защита

**Приобретенный иммунитет:**
• Клетки: T-лимфоциты, B-лимфоциты
• Медленный ответ: 4-7 дней (первичный)
• Специфическая защита + память

**Антитела (иммуноглобулины):**
• IgG - основной класс, проникает через плаценту
• IgM - первый при инфекции
• IgA - слизистые оболочки
• IgE - аллергии, паразиты`,

        'курени': `🚭 **КУРЕНИЕ - Медицинские последствия:**

**Непосредственные эффекты:**
• Через 7 секунд: никотин в мозге
• Через 10 минут: сосудосуживающий эффект
• Через 30 минут: повышение давления и пульса

**Долгосрочные риски:**
• Рак легких: риск ↑ в 25 раз
• ХОБЛ: риск ↑ в 13 раз
• Инфаркт: риск ↑ в 2-4 раза
• Инсульт: риск ↑ в 2 раза

**После отказа:**
• 20 минут: нормализация давления и пульса
• 12 часов: нормализация CO в крови
• 2-12 недель: улучшение функции легких
• 1 год: риск сердечных заболеваний ↓ на 50%`
    };
    
    // Ищем совпадение
    for (const [keyword, response] of Object.entries(medicalKnowledge)) {
        if (lowerMessage.includes(keyword)) {
            return response;
        }
    }
    
    // Общий ответ
    return `🎓 **NovaMed AI - Медицинский ассистент**

Я могу подробно объяснить:

❤️ **СЕРДЦЕ** - анатомия, физиология, заболевания
🫁 **ЛЁГКИЕ** - дыхательная система, газообмен  
🧠 **МОЗГ** - неврология, нейроны, функции
🩸 **ДИАБЕТ** - типы, диагностика, лечение
🛡️ **ИММУНИТЕТ** - защитные механизмы
🚭 **КУРЕНИЕ** - последствия для здоровья

Задайте конкретный вопрос, и я дам развернутый научный ответ! 💊`;
}

function displayMessage(message, sender) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = sender === 'ai' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    const time = document.createElement('span');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    if (sender === 'ai') {
        typeMessage(content, message);
    } else {
        content.innerHTML = `<p>${message}</p>`;
    }
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    messageDiv.appendChild(time);
    chatMessages.appendChild(messageDiv);
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function typeMessage(element, message) {
    isTyping = true;
    let i = 0;
    
    function typeWriter() {
        if (i < message.length) {
            element.innerHTML = `<p>${message.substring(0, i + 1)}</p>`;
            i++;
            setTimeout(typeWriter, 20);
        } else {
            isTyping = false;
        }
    }
    
    typeWriter();
}

function askQuickQuestion(question) {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.value = question;
        sendMessage();
    }
}

window.sendMessage = sendMessage;
window.askQuickQuestion = askQuickQuestion;

console.log('🎯 Free AI Assistant loaded - No API key needed!');
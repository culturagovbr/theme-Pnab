/** Campo editável de uma célula da tabela do formulário de resultado, na linha ou no modal. */
app.component('opportunity-resultado-celula', {
    template: $TEMPLATES['opportunity-resultado-celula'],
    emits: ['definir'],

    setup() {
        const translateMessage = Utils.getTexts('opportunity-resultado-celula');
        return { translateMessage };
    },

    props: {
        coluna: {
            type: Object,
            required: true,
        },
        valor: {
            type: [String, Number],
            default: null,
        },
    },

    computed: {
        campo() {
            return {
                text: 'texto', number: 'numero', currency: 'moeda', dropdown: 'lista', escolha_unica: 'lista',
            }[this.coluna.tipo] ?? 'desconhecido';
        },

        mascara() {
            return resultadoMascara(this.coluna.mascara);
        },

        moeda() {
            return this.valor === null || this.valor === '' ? null : Number(this.valor);
        },
    },

    methods: {
        definir(valor) {
            this.$emit('definir', valor === '' ? null : valor);
        },

        // o campo de moeda lê texto sem dígito como zero
        esvaziaSemDigito(event) {
            if (!/\d/.test(event.target.value)) {
                event.target.value = '';
            }
        },
    },
});

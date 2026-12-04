
CC = gcc
CFLAGS = -Wall -Wextra -g

SRC = src
INCLUDE = include
BUILD = build

TARGET = $(BUILD)/alg26

SOURCES = $(SRC)/main.c \
          $(SRC)/ast.c \
          $(SRC)/tabela_simbolos.c \
          $(SRC)/semantico.c \
          $(SRC)/resultado.c \
          $(SRC)/json.c

HEADERS = $(wildcard $(INCLUDE)/*.h)

.PHONY: all clean afd

all: $(TARGET)

$(BUILD):
	mkdir -p $(BUILD)

$(BUILD)/sintatico.tab.c: $(SRC)/sintatico.y $(HEADERS) | $(BUILD)
	bison -d -v --report=all \
		--graph=$(BUILD)/afd.dot \
		-o $(BUILD)/sintatico.tab.c \
		$(SRC)/sintatico.y

$(BUILD)/lex.yy.c: $(SRC)/lexico.l $(BUILD)/sintatico.tab.c
	flex -o $(BUILD)/lex.yy.c $(SRC)/lexico.l

$(TARGET): $(BUILD)/sintatico.tab.c \
	$(BUILD)/lex.yy.c \
	$(SOURCES) \
	$(HEADERS)
	$(CC) $(CFLAGS) \
		-I$(BUILD) \
		-I$(INCLUDE) \
		$(BUILD)/sintatico.tab.c \
		$(BUILD)/lex.yy.c \
		$(SOURCES) \
		-o $(TARGET)

afd: $(TARGET)
	dot -Tpdf $(BUILD)/afd.dot -o $(BUILD)/afd.pdf

clean:
	rm -rf $(BUILD)
